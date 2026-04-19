export interface TitanSubTask {
  id: string;
  title: string;
}

export interface TitanTask {
  id: string;
  time: string;
  title: string;
  description: string;
  phase: string;
  subtasks?: TitanSubTask[];
}

export const TITAN_TASKS: TitanTask[] = [
  { 
    id: 'boot_sequence', 
    time: '05:30', 
    title: 'Boot Sequence', 
    description: 'Consume 1 liter water. 3-min cold shower to force dopamine spike.', 
    phase: 'Phase 1: Cold Start' 
  },
  { 
    id: 'ultra_block_1', 
    time: '05:45', 
    title: 'Ultra Block 1 (The Heavy Lift)', 
    description: 'Target: 35 Qs. Hardest subject. "Trace-and-Build" protocol.', 
    phase: 'Phase 1: Cold Start',
    subtasks: [
      { id: 'ub1_c1', title: 'Cycle 1 (90 mins)' },
      { id: 'ub1_c2', title: 'Cycle 2 (90 mins)' }
    ]
  },
  { 
    id: 'refuel', 
    time: '09:00', 
    title: 'Refuel & Necessities', 
    description: 'High-protein breakfast. Chores, desk organization.', 
    phase: 'Phase 1: Cold Start' 
  },
  { 
    id: 'ultra_block_2', 
    time: '09:45', 
    title: 'Ultra Block 2 (The Velocity Sprint)', 
    description: 'Target: 40 Qs. Secondary subject. Use "Cheat Codes".', 
    phase: 'Phase 2: Velocity & Attrition',
    subtasks: [
      { id: 'ub2_c1', title: 'Cycle 1 (90 mins)' },
      { id: 'ub2_c2', title: 'Cycle 2 (90 mins)' }
    ]
  },
  { 
    id: 'lunch', 
    time: '13:00', 
    title: 'Lunch & The System Reboot', 
    description: 'Moderate-carb meal. 20-min NSDR (Non-Sleep Deep Rest) protocol.', 
    phase: 'Phase 2: Velocity & Attrition' 
  },
  { 
    id: 'ultra_block_3', 
    time: '14:00', 
    title: 'Ultra Block 3 (The Attrition War)', 
    description: 'Target: 35 Qs. Mixed/Chemistry. Stand up/whiteboard if stuck.', 
    phase: 'Phase 3: The Afternoon Grind',
    subtasks: [
      { id: 'ub3_c1', title: 'Cycle 1 (90 mins)' },
      { id: 'ub3_c2', title: 'Cycle 2 (90 mins)' }
    ]
  },
  { 
    id: 'hypertrophy', 
    time: '17:30', 
    title: 'The Hypertrophy Strike', 
    description: 'Heavy sets: Overhead Presses, Bent-over Rows, Calf Raises. Push to mechanical failure.', 
    phase: 'Phase 4: Hypertrophy & The Flush' 
  },
  { 
    id: 'post_strike', 
    time: '18:30', 
    title: 'Post-Strike', 
    description: 'Cool down, shower, eat largest protein-heavy meal to fuel repair.', 
    phase: 'Phase 4: Hypertrophy & The Flush' 
  },
  { 
    id: 'daily_audit', 
    time: '19:30', 
    title: 'Block 4 (The Daily Audit)', 
    description: 'Target: 0 New Qs. Re-solve "Tier 3" (Red) questions failed in morning from scratch.', 
    phase: 'Phase 5: The Refactor & Shutdown' 
  },
  { 
    id: 'shutdown', 
    time: '22:30', 
    title: 'System Shutdown', 
    description: 'Zero screens. Clean/ink fountain pen. Write top 3 topics for tomorrow.', 
    phase: 'Phase 5: The Refactor & Shutdown' 
  },
  { 
    id: 'sleep', 
    time: '23:30', 
    title: 'Sleep', 
    description: '6 continuous hours of recovery.', 
    phase: 'Phase 5: The Refactor & Shutdown' 
  }
];
