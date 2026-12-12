import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { GameState, GameHistoryEntry, TrainColor } from './types/game';
import {
  createNewGame,
  drawFaceUpCard,
  drawDeckCard,
  claimRoute,
  startDrawMissions,
  confirmKeepMissions,
  drawEventCard,
  calculateFinalScores,
  computeBotAction,
  isPlayerBot,
  PlayerSetupInput,
} from './engine/gameLogic';
import { PLAYER_COLORS } from './data/usaMap';
import {
  loadCurrentGame,
  saveCurrentGame,
  loadGameHistory,
  saveGameToHistory,
  clearGameHistory,
} from './engine/storage';
import {
  MultiplayerClient,
  LobbyPlayer,
  RemoteGameAction,
} from './engine/multiplayer';
import { HomeScreen } from './components/HomeScreen';
import { SetupScreen } from './components/SetupScreen';
import { OnlineLobbyScreen } from './components/OnlineLobbyScreen';
import { GameBoard } from './components/GameBoard';
import { ResultsScreen } from './components/ResultsScreen';
import { HowToPlayModal } from './components/HowToPlayModal';
import { HistoryModal } from './components/HistoryModal';

type Screen = 'home' | 'setup' | 'online' | 'game' | 'results';

function getInitialRoomCode(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') ?? '').trim().toUpperCase();
  } catch {
    return '';
  }
}

export default function App() {
  const initialRoom = useMemo(() => getInitialRoomCode(), []);
  const [screen, setScreen] = useState<Screen>(initialRoom ? 'online' : 'home');
  const [lang, setLang] = useState<'zh' | 'en'>(() => {
    try {
      return localStorage.getItem('hk_mtr_lang_v1') === 'en' ? 'en' : 'zh';
    } catch {
      return 'zh';
    }
  });
  const [game, setGame] = useState<GameState | null>(() => loadCurrentGame());
  const [history, setHistory] = useState<GameHistoryEntry[]>(() => loadGameHistory());
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Online Multiplayer state
  const mpRef = useRef<MultiplayerClient | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [onlineStatus, setOnlineStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [onlineError, setOnlineError] = useState<string | null>(null);
  const [roomCode, setRoomCode] = useState('');
  const [isHost, setIsHost] = useState(false);
  const [myPeerId, setMyPeerId] = useState('');
  const [lobbyPlayers, setLobbyPlayers] = useState<LobbyPlayer[]>([]);
  const [peerToPlayerId, setPeerToPlayerId] = useState<Record<string, string>>({});

  // Keep latest refs for host action handler
  const gameRef = useRef<GameState | null>(game);
  const peerMapRef = useRef<Record<string, string>>(peerToPlayerId);
  useEffect(() => {
    gameRef.current = game;
  }, [game]);
  useEffect(() => {
    peerMapRef.current = peerToPlayerId;
  }, [peerToPlayerId]);

  const handleToggleLang = () => {
    setLang((prev) => {
      const next = prev === 'zh' ? 'en' : 'zh';
      try {
        localStorage.setItem('hk_mtr_lang_v1', next);
      } catch {
        // Ignore
      }
      return next;
    });
  };

  // Persist active local game to LocalStorage
  useEffect(() => {
    if (game && !game.isFinished && !isOnline) {
      saveCurrentGame(game);
    }
  }, [game, isOnline]);

  // Cleanup WebRTC on unmount
  useEffect(() => {
    return () => {
      mpRef.current?.destroy();
    };
  }, []);

  const finalScores = useMemo(() => {
    if (!game || !game.isFinished) return [];
    return calculateFinalScores(game);
  }, [game]);

  const finalizeIfFinished = useCallback((prev: GameState, next: GameState) => {
    if (next.isFinished && !prev.isFinished) {
      const scores = calculateFinalScores(next);
      if (scores.length > 0) {
        const winner = scores[0];
        const entry: GameHistoryEntry = {
          id: next.id,
          date: Date.now(),
          winnerName: winner.name,
          winnerColor: winner.colorHex,
          winnerScore: winner.totalScore,
          players: scores.map((s) => ({
            name: s.name,
            colorHex: s.colorHex,
            score: s.totalScore,
          })),
          turns: next.turnNumber,
        };
        const updated = saveGameToHistory(entry);
        setHistory(updated);
      }
      saveCurrentGame(null);
      setScreen('results');
    }
  }, []);

  const applyActionToState = useCallback(
    (g: GameState, action: RemoteGameAction): GameState => {
      switch (action.type) {
        case 'draw_face_up':
          return drawFaceUpCard(g, action.index);
        case 'draw_deck':
          return drawDeckCard(g);
        case 'claim_route':
          return claimRoute(g, action.routeId, action.color);
        case 'start_missions':
          return startDrawMissions(g);
        case 'confirm_missions':
          return confirmKeepMissions(g, action.ids);
        case 'draw_event':
          return drawEventCard(g);
        case 'finish_early':
          return { ...g, isFinished: true };
      }
    },
    []
  );

  const ensureMpClient = useCallback(() => {
    if (!mpRef.current) {
      const client = new MultiplayerClient();
      client.onStatus = (st, detail) => {
        setOnlineStatus(st);
        setOnlineError(st === 'error' ? detail ?? 'Connection error' : null);
      };
      client.onLobbyUpdate = (players, code) => {
        setLobbyPlayers(players);
        setRoomCode(code);
        setMyPeerId(client.myPeerId);
      };
      client.onGameState = (nextState, pMap) => {
        const prev = gameRef.current;
        setPeerToPlayerId(pMap);
        setGame(nextState);
        setIsOnline(true);
        if (nextState.isFinished) {
          if (prev) finalizeIfFinished(prev, nextState);
          else setScreen('results');
        } else {
          setScreen('game');
        }
      };
      client.onGuestAction = (fromPeerId, action) => {
        const current = gameRef.current;
        if (!current || !client.isHost) return;
        const senderPlayerId = peerMapRef.current[fromPeerId];
        const activePlayer = current.players[current.currentPlayerIndex];
        if (action.type !== 'finish_early' && senderPlayerId !== activePlayer.id) {
          return; // Ignore out-of-turn action
        }
        const next = applyActionToState(current, action);
        setGame(next);
        client.broadcastGameState(next, peerMapRef.current);
        finalizeIfFinished(current, next);
      };
      mpRef.current = client;
    }
    return mpRef.current;
  }, [applyActionToState, finalizeIfFinished]);

  const handleCreateRoom = async (name: string, colorId: string) => {
    setOnlineError(null);
    const client = ensureMpClient();
    setIsHost(true);
    try {
      const code = await client.createRoom(name, colorId);
      setRoomCode(code);
      setMyPeerId(client.myPeerId);
    } catch {
      // Status callback sets error
    }
  };

  const handleJoinRoom = async (code: string, name: string, colorId: string) => {
    setOnlineError(null);
    const client = ensureMpClient();
    setIsHost(false);
    try {
      await client.joinRoom(code, name, colorId);
      setMyPeerId(client.myPeerId);
    } catch {
      // Status callback sets error
    }
  };

  const handleStartOnlineGame = () => {
    const client = mpRef.current;
    if (!client || !client.isHost) return;
    const playersList = client.getLobbyPlayers();
    if (playersList.length < 2) return;

    const setupInput: PlayerSetupInput[] = playersList.map((p) => ({
      name: p.name,
      colorId: p.colorId,
      isBot: Boolean(p.isBot),
    }));
    const newGame = createNewGame(setupInput);
    const mapping: Record<string, string> = {};
    playersList.forEach((lp, idx) => {
      mapping[lp.peerId] = newGame.players[idx].id;
    });
    setPeerToPlayerId(mapping);
    peerMapRef.current = mapping;
    setIsOnline(true);
    setGame(newGame);
    setScreen('game');
    client.broadcastGameState(newGame, mapping);
  };

  // Automatic CPU / AI turn runner (runs locally, or on Host in Online mode)
  const activePlayerForBot = game?.players[game.currentPlayerIndex];
  const activeIsBot = isPlayerBot(activePlayerForBot);
  const botTriggerKey = game
    ? `${game.id}-${game.turnNumber}-${game.currentPlayerIndex}-${game.turnState}-${game.players[game.currentPlayerIndex]?.hand.length}`
    : '';

  useEffect(() => {
    if (screen !== 'game' || !game || game.isFinished) return;
    if (!activeIsBot) return;
    if (isOnline && !isHost) return;

    const timer = setTimeout(() => {
      const current = gameRef.current;
      if (!current || current.isFinished) return;
      const currActive = current.players[current.currentPlayerIndex];
      if (!isPlayerBot(currActive)) return;
      const decision = computeBotAction(current);
      const next = applyActionToState(current, decision);
      setGame(next);
      if (isOnline) {
        mpRef.current?.broadcastGameState(next, peerMapRef.current);
      }
      finalizeIfFinished(current, next);
    }, 850);

    return () => clearTimeout(timer);
  }, [screen, botTriggerKey, activeIsBot, game?.isFinished, isOnline, isHost, applyActionToState, finalizeIfFinished]);

  const handleLeaveOnline = () => {
    mpRef.current?.destroy();
    mpRef.current = null;
    setIsOnline(false);
    setOnlineStatus('idle');
    setOnlineError(null);
    setRoomCode('');
    setLobbyPlayers([]);
    setPeerToPlayerId({});
    setScreen('home');
  };

  const handleStartNewGame = (playersInput: PlayerSetupInput[]) => {
    setIsOnline(false);
    const newGame = createNewGame(playersInput);
    setGame(newGame);
    setScreen('game');
  };

  const handleRematch = () => {
    if (isOnline) {
      if (isHost) handleStartOnlineGame();
      return;
    }
    if (!game) {
      setScreen('setup');
      return;
    }
    const rematchInput: PlayerSetupInput[] = game.players.map((p) => ({
      name: p.name,
      colorId: p.colorId,
    }));
    handleStartNewGame(rematchInput);
  };

  const dispatchAction = (action: RemoteGameAction) => {
    if (isOnline) {
      mpRef.current?.sendAction(action);
      return;
    }
    if (!game) return;
    const next = applyActionToState(game, action);
    setGame(next);
    finalizeIfFinished(game, next);
  };

  const localPlayerId = isOnline ? peerToPlayerId[myPeerId] : undefined;

  return (
    <>
      {screen === 'home' && (
        <HomeScreen
          hasSavedGame={Boolean(game && !game.isFinished && !isOnline)}
          lang={lang}
          onToggleLang={handleToggleLang}
          onContinueGame={() => setScreen('game')}
          onNewGame={() => setScreen('setup')}
          onOpenOnline={() => setScreen('online')}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
          onOpenHistory={() => setShowHistory(true)}
        />
      )}

      {screen === 'setup' && (
        <SetupScreen
          lang={lang}
          onBack={() => setScreen('home')}
          onStartGame={handleStartNewGame}
        />
      )}

      {screen === 'online' && (
        <OnlineLobbyScreen
          lang={lang}
          initialRoomCode={initialRoom}
          roomCode={roomCode}
          isHost={isHost}
          status={onlineStatus}
          errorText={onlineError}
          lobbyPlayers={lobbyPlayers}
          myPeerId={myPeerId}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          onUpdateProfile={(n, c) => mpRef.current?.updateMyProfile(n, c)}
          onAddBot={() => {
            const used = new Set(lobbyPlayers.map((p) => p.colorId));
            const nextColor =
              PLAYER_COLORS.find((c) => !used.has(c.id))?.id ?? PLAYER_COLORS[0].id;
            const botNum = lobbyPlayers.filter((p) => p.isBot).length + 1;
            mpRef.current?.addBot(
              nextColor,
              lang === 'en' ? `🤖 CPU ${botNum}` : `🤖 電腦 ${botNum}`
            );
          }}
          onRemoveBot={(id) => mpRef.current?.removeBot(id)}
          onStartOnlineGame={handleStartOnlineGame}
          onBack={handleLeaveOnline}
        />
      )}

      {screen === 'game' && game && (
        <GameBoard
          game={game}
          lang={lang}
          onToggleLang={handleToggleLang}
          localPlayerId={localPlayerId}
          roomCode={isOnline ? roomCode : undefined}
          onDrawFaceUp={(idx) => dispatchAction({ type: 'draw_face_up', index: idx })}
          onDrawDeck={() => dispatchAction({ type: 'draw_deck' })}
          onClaimRoute={(routeId, color?: TrainColor) =>
            dispatchAction({ type: 'claim_route', routeId, color })
          }
          onStartDrawMissions={() => dispatchAction({ type: 'start_missions' })}
          onConfirmMissions={(ids) => dispatchAction({ type: 'confirm_missions', ids })}
          onDrawEvent={() => dispatchAction({ type: 'draw_event' })}
          onFinishEarly={() => dispatchAction({ type: 'finish_early' })}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
          onGoHome={isOnline ? handleLeaveOnline : () => setScreen('home')}
        />
      )}

      {screen === 'results' && game && (
        <ResultsScreen
          scores={finalScores}
          onRematch={handleRematch}
          onHome={isOnline ? handleLeaveOnline : () => setScreen('home')}
        />
      )}

      {showHowToPlay && (
        <HowToPlayModal lang={lang} onClose={() => setShowHowToPlay(false)} />
      )}

      {showHistory && (
        <HistoryModal
          history={history}
          onClear={() => {
            clearGameHistory();
            setHistory([]);
          }}
          onClose={() => setShowHistory(false)}
        />
      )}
    </>
  );
}
