import React from 'react';
import { NPCS } from '../data/npcData';
import NPC from './NPC';

/**
 * Manages all living NPC characters in the Christmas Village.
 */
export default function NPCManager() {
  return (
    <group>
      {NPCS.map((npc) => (
        <NPC key={npc.id} npc={npc} />
      ))}
    </group>
  );
}
