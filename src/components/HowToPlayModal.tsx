import React from 'react';
import { X } from 'lucide-react';

interface HowToPlayModalProps {
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <h3 className="text-xl font-bold text-white uppercase">
            玩法說明 — HK MTR Rail Quest 香港地鐵大冒險
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm text-slate-300 leading-relaxed">
          <section>
            <h4 className="font-bold text-amber-400 uppercase text-xs tracking-wider mb-1.5">
              Objective
            </h4>
            <p>
              在港島、九龍、新界及大嶼山 35 個港鐵車站之間佔領鐵路路線、完成秘密目的地任務及 6 大地鐵路線挑戰，奪得最高總分！
            </p>
          </section>

          <section>
            <h4 className="font-bold text-amber-400 uppercase text-xs tracking-wider mb-1.5">
              On Your Turn (Choose 1 Action)
            </h4>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong className="text-white">Draw Train Cards:</strong> Take 2 cards from the 5 face-up market cards or the deck. Taking a face-up <strong>Wild</strong> counts as your entire draw.
              </li>
              <li>
                <strong className="text-white">Claim a Railway Route:</strong> Tap any glowing unclaimed route on the map (or select from the Routes tab) and spend matching color train cards (plus Wilds). Gray routes accept any single color.
              </li>
              <li>
                <strong className="text-white">Draw Destination Missions:</strong> Draw 2 new missions and keep at least 1.
              </li>
              <li>
                <strong className="text-white">Draw a Special Event Card:</strong> Trigger a balanced basketball-themed boost such as <em>Double Points</em>, <em>Home Court Advantage</em>, <em>Overtime Bonus</em>, <em>Road Trip Bonus</em>, <em>Wild Card</em>, or <em>Fast Break</em>.
              </li>
            </ul>
          </section>

          <section>
            <h4 className="font-bold text-orange-400 uppercase text-xs tracking-wider mb-1.5">
              港鐵轉車樞紐與路線獎勵 🚇
            </h4>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong className="text-white">轉車站獎勵:</strong> Earn <strong>+2 pts</strong> for every route connecting two 轉車樞紐站, or <strong>+1 pt</strong> if one endpoint is an 轉車樞紐站.
              </li>
              <li>
                <strong className="text-white">地鐵路線挑戰:</strong> Connect all cities in a featured Road Trip (e.g., <em>中環 → 尖沙咀 → 旺角 → 紅磡</em>) in one continuous network to earn <strong>+10 to +14 bonus points</strong>!
              </li>
              <li>
                <strong className="text-white">港鐵網絡之王:</strong> At game end, the player connected to the most 不同轉車樞紐站 earns <strong>+8 bonus points</strong>.
              </li>
            </ul>
          </section>

          <section>
            <h4 className="font-bold text-sky-400 uppercase text-xs tracking-wider mb-1.5">
              Ending the Game & Scoring
            </h4>
            <p>
              When any player drops to <strong>2 or fewer train pieces</strong>, every player gets one final turn. Completed missions add their full point value; incomplete missions subtract half their value.
            </p>
          </section>
        </div>

        <div className="px-6 py-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
