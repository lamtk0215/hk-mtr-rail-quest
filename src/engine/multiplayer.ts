import Peer, { DataConnection } from 'peerjs';
import { GameState, TrainColor } from '../types/game';

export interface LobbyPlayer {
  peerId: string;
  name: string;
  colorId: string;
  isHost: boolean;
  isBot?: boolean;
}

export type RemoteGameAction =
  | { type: 'draw_face_up'; index: number }
  | { type: 'draw_deck' }
  | { type: 'claim_route'; routeId: string; color?: TrainColor }
  | { type: 'start_missions' }
  | { type: 'confirm_missions'; ids: string[] }
  | { type: 'draw_event' }
  | { type: 'finish_early' };

export type NetMessage =
  | { kind: 'JOIN_REQUEST'; name: string; colorId: string }
  | { kind: 'UPDATE_PROFILE'; name: string; colorId: string }
  | { kind: 'LOBBY_STATE'; roomCode: string; players: LobbyPlayer[] }
  | { kind: 'GAME_STATE'; state: GameState; peerToPlayerId: Record<string, string> }
  | { kind: 'GAME_ACTION'; action: RemoteGameAction }
  | { kind: 'ERROR'; message: string };

const ROOM_PREFIX = 'hkmtr-quest-';

export function generateRoomCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function getRoomPeerId(code: string): string {
  return `${ROOM_PREFIX}${code.trim().toUpperCase()}`;
}

export class MultiplayerClient {
  peer: Peer | null = null;
  isHost = false;
  roomCode = '';
  myPeerId = '';
  private hostConn: DataConnection | null = null;
  private guestConns: Map<string, DataConnection> = new Map();

  onLobbyUpdate?: (players: LobbyPlayer[], roomCode: string) => void;
  onGameState?: (state: GameState, peerToPlayerId: Record<string, string>) => void;
  onGuestAction?: (fromPeerId: string, action: RemoteGameAction) => void;
  onStatus?: (status: 'connecting' | 'connected' | 'error', detail?: string) => void;

  private lobbyPlayers: LobbyPlayer[] = [];

  createRoom(hostName: string, hostColorId: string): Promise<string> {
    this.destroy();
    this.isHost = true;
    const code = generateRoomCode();
    this.roomCode = code;
    this.onStatus?.('connecting');

    return new Promise((resolve, reject) => {
      const peer = new Peer(getRoomPeerId(code));
      this.peer = peer;

      peer.on('open', (id) => {
        this.myPeerId = id;
        this.lobbyPlayers = [
          { peerId: id, name: hostName.trim() || 'Player 1', colorId: hostColorId, isHost: true },
        ];
        this.onStatus?.('connected');
        this.onLobbyUpdate?.([...this.lobbyPlayers], code);
        resolve(code);
      });

      peer.on('connection', (conn) => {
        conn.on('open', () => {
          this.guestConns.set(conn.peer, conn);
        });

        conn.on('data', (raw) => {
          const msg = raw as NetMessage;
          if (!msg || typeof msg !== 'object') return;

          if (msg.kind === 'JOIN_REQUEST') {
            if (this.lobbyPlayers.length >= 5) {
              conn.send({ kind: 'ERROR', message: 'Room is full (max 5 players).' } as NetMessage);
              return;
            }
            const existing = this.lobbyPlayers.find((p) => p.peerId === conn.peer);
            if (!existing) {
              this.lobbyPlayers.push({
                peerId: conn.peer,
                name: msg.name.trim() || `Player ${this.lobbyPlayers.length + 1}`,
                colorId: msg.colorId,
                isHost: false,
              });
            }
            this.broadcastLobby();
          } else if (msg.kind === 'UPDATE_PROFILE') {
            this.lobbyPlayers = this.lobbyPlayers.map((p) =>
              p.peerId === conn.peer
                ? { ...p, name: msg.name.trim() || p.name, colorId: msg.colorId }
                : p
            );
            this.broadcastLobby();
          } else if (msg.kind === 'GAME_ACTION') {
            this.onGuestAction?.(conn.peer, msg.action);
          }
        });

        conn.on('close', () => {
          this.guestConns.delete(conn.peer);
          this.lobbyPlayers = this.lobbyPlayers.filter((p) => p.peerId !== conn.peer);
          this.broadcastLobby();
        });
      });

      peer.on('error', (err) => {
        this.onStatus?.('error', err.message || 'Connection error');
        reject(err);
      });
    });
  }

  joinRoom(code: string, name: string, colorId: string): Promise<void> {
    this.destroy();
    this.isHost = false;
    this.roomCode = code.trim().toUpperCase();
    this.onStatus?.('connecting');

    return new Promise((resolve, reject) => {
      const peer = new Peer();
      this.peer = peer;

      peer.on('open', (id) => {
        this.myPeerId = id;
        const conn = peer.connect(getRoomPeerId(this.roomCode), { reliable: true });
        this.hostConn = conn;

        const timeout = setTimeout(() => {
          this.onStatus?.('error', '找不到房間，請檢查房間號碼 Room not found');
          reject(new Error('Room timeout'));
        }, 10000);

        conn.on('open', () => {
          clearTimeout(timeout);
          this.onStatus?.('connected');
          conn.send({
            kind: 'JOIN_REQUEST',
            name: name.trim() || 'Guest',
            colorId,
          } as NetMessage);
          resolve();
        });

        conn.on('data', (raw) => {
          const msg = raw as NetMessage;
          if (!msg || typeof msg !== 'object') return;
          if (msg.kind === 'LOBBY_STATE') {
            this.lobbyPlayers = msg.players;
            this.onLobbyUpdate?.(msg.players, msg.roomCode);
          } else if (msg.kind === 'GAME_STATE') {
            this.onGameState?.(msg.state, msg.peerToPlayerId);
          } else if (msg.kind === 'ERROR') {
            this.onStatus?.('error', msg.message);
          }
        });

        conn.on('close', () => {
          this.onStatus?.('error', '與房主連線已中斷 Disconnected from host');
        });
      });

      peer.on('error', (err) => {
        this.onStatus?.('error', err.message || 'Connection failed');
        reject(err);
      });
    });
  }

  updateMyProfile(name: string, colorId: string) {
    if (this.isHost) {
      this.lobbyPlayers = this.lobbyPlayers.map((p) =>
        p.peerId === this.myPeerId ? { ...p, name: name.trim() || p.name, colorId } : p
      );
      this.broadcastLobby();
    } else if (this.hostConn?.open) {
      this.hostConn.send({ kind: 'UPDATE_PROFILE', name, colorId } as NetMessage);
    }
  }

  broadcastLobby() {
    const msg: NetMessage = {
      kind: 'LOBBY_STATE',
      roomCode: this.roomCode,
      players: [...this.lobbyPlayers],
    };
    this.onLobbyUpdate?.([...this.lobbyPlayers], this.roomCode);
    for (const conn of this.guestConns.values()) {
      if (conn.open) conn.send(msg);
    }
  }

  broadcastGameState(state: GameState, peerToPlayerId: Record<string, string>) {
    if (!this.isHost) return;
    const msg: NetMessage = { kind: 'GAME_STATE', state, peerToPlayerId };
    for (const conn of this.guestConns.values()) {
      if (conn.open) conn.send(msg);
    }
  }

  sendAction(action: RemoteGameAction) {
    if (this.isHost) {
      this.onGuestAction?.(this.myPeerId, action);
    } else if (this.hostConn?.open) {
      this.hostConn.send({ kind: 'GAME_ACTION', action } as NetMessage);
    }
  }

  addBot(colorId: string, name?: string) {
    if (!this.isHost || this.lobbyPlayers.length >= 5) return;
    const botNum = this.lobbyPlayers.filter((p) => p.isBot).length + 1;
    this.lobbyPlayers.push({
      peerId: `bot-${Date.now()}-${botNum}`,
      name: name ?? `🤖 電腦 ${botNum}`,
      colorId,
      isHost: false,
      isBot: true,
    });
    this.broadcastLobby();
  }

  removeBot(botPeerId: string) {
    if (!this.isHost) return;
    this.lobbyPlayers = this.lobbyPlayers.filter((p) => p.peerId !== botPeerId);
    this.broadcastLobby();
  }

  getLobbyPlayers(): LobbyPlayer[] {
    return [...this.lobbyPlayers];
  }

  destroy() {
    for (const conn of this.guestConns.values()) {
      try {
        conn.close();
      } catch {
        // Ignore
      }
    }
    this.guestConns.clear();
    if (this.hostConn) {
      try {
        this.hostConn.close();
      } catch {
        // Ignore
      }
      this.hostConn = null;
    }
    if (this.peer) {
      try {
        this.peer.destroy();
      } catch {
        // Ignore
      }
      this.peer = null;
    }
    this.lobbyPlayers = [];
    this.roomCode = '';
    this.myPeerId = '';
  }
}
