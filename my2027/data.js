/* Seed plan for 2027 — approved in chat. Everything here is editable in the app. */
window.SEED = (() => {
  const AREAS = [
    { id: 'career', name: 'Embedded career', short: 'Career', c: '#d85a30' },
    { id: 'gate', name: 'GATE & learning', short: 'GATE', c: '#534ab7' },
    { id: 'body', name: 'Body & health', short: 'Body', c: '#3b8a3e' },
    { id: 'presence', name: 'Presence & confidence', short: 'Presence', c: '#d4537e' },
    { id: 'mind', name: 'Mind & spirit', short: 'Mind', c: '#0f7c6e' },
    { id: 'create', name: 'Creativity & fun', short: 'Fun', c: '#e0901c' },
    { id: 'money', name: 'Money & travel', short: 'Money', c: '#8a5a2b' },
    { id: 'people', name: 'Relationships', short: 'People', c: '#7f6bd8' },
  ];

  const wheel = { career: [5, 8], gate: [2, 7], body: [3, 8], presence: [3, 8], mind: [4, 7], create: [5, 8], money: [6, 8], people: [6, 8] };

  const prios = [
    { id: 'p1', title: 'The Energy Engine', sub: 'Sleep, gym, food', why: 'Everything else runs on this. Fix sleep, lift 5× a week, eat to grow — and discipline gets easier everywhere.', goals: ['g-sleep', 'g-gym', 'g-weight', 'g-food', 'g-pcod', 'g-reels'] },
    { id: 'p2', title: "Engineer's Mind", sub: 'Embedded depth + GATE 2028', why: 'Understand the machine, not memorise it. Register-level first, layered design, then RTOS — with GATE growing alongside.', goals: ['g-embedded', 'g-gate', 'g-deep', 'g-github'] },
    { id: 'p3', title: 'Show Up & Speak Up', sub: 'Presence, consistency, confidence', why: 'Dressed, put-together, there every day — and your weekly explainer is your speaking practice and your content.', goals: ['g-presence', 'g-speak', 'g-posture', 'g-office', 'g-content'] },
  ];

  const EMB = [
    ['What happens when you press reset: memory map, startup file, vector table', 'Embedded C essentials: volatile, const, register pointers, bit tricks', 'Memory: .text / .data / .bss, stack vs heap, reading a .map file', 'Your first GPIO driver from scratch (no HAL)', 'Layered architecture: App → Service → BSP → Target', 'Interrupts & the NVIC: the CPU gets tapped on the shoulder', 'Timers & PWM', 'UART driver: polling → interrupts → ring buffer', 'ADC, DAC and a first look at DMA', 'Inside ARM Cortex-M: registers, pipeline, modes, SysTick', 'Mini-project: layered sensor logger (ADC → UART)', 'Clean up, push to GitHub, film an explainer'],
    ['I2C: how two wires share a whole bus', 'I2C driver: master transmit & receive', 'I2C with a real sensor', 'SPI: two shift registers swapping bits', 'SPI driver + a real device', 'DMA deep dive: data moving without the CPU', 'DMA with UART and ADC', 'CAN basics: how cars talk', 'State machines for embedded apps', 'Clocks (RCC, PLL) and low-power modes', 'Project: sensor hub (I2C + SPI + UART, layered)', 'Clean up, push to GitHub, film an explainer'],
    ['Why an RTOS? Super-loop vs scheduler', 'Context switch: PendSV and task stacks', 'Write your own tiny round-robin scheduler', 'FreeRTOS set-up on the Nucleo', 'Tasks, priorities and task states', 'Queues: tasks passing notes', 'Semaphores: binary and counting', 'Mutexes and priority inversion', 'ISR ↔ task communication', 'Software timers and event groups', 'Memory in an RTOS: heaps, stack-overflow checks', 'RTOS project + explainer'],
    ['Capstone: requirements and architecture diagram', 'Module interfaces — headers first', 'BSP and drivers for the capstone', 'Service layer', 'App tasks on FreeRTOS', 'Debugging: breakpoints and HardFault analysis', 'Optimisation: size, speed and the map file', 'Bootloader basics', 'Unit testing embedded C', 'Code review and refactor', 'Documentation and README', 'Demo video + portfolio post'],
  ];

  const GATEW = [
    ['Number systems & Boolean algebra', 'K-maps & static CMOS gates', 'Arithmetic circuits, mux, decoders', 'Latches, flip-flops, counters', 'Shift registers & FSMs', 'Timing: setup/hold, critical path', 'ADC/DAC, sample & hold', 'Memories (ROM/SRAM/DRAM) & computer organisation', 'Linear algebra I: rank, equations', 'Linear algebra II: eigenvalues', 'Probability & distributions', 'Statistics + mixed previous-year questions'],
    ['Node/mesh, superposition', 'Thevenin/Norton, max power transfer', 'Phasors & complex power', 'RL/RC/RLC transients', 'Laplace in networks, 2-port parameters', 'LTI systems & convolution', 'Fourier series & transform', 'Sampling & reconstruction', 'DTFT, DFT, z-transform', 'FIR & IIR filters', 'Calculus', 'Differential equations'],
    ['Energy bands & carriers', 'Carrier transport: drift, diffusion', 'PN junction & Zener', 'BJT, MOS capacitor, MOSFET', 'Diode circuits: clippers, clampers, rectifiers', 'BJT/MOSFET amplifiers', 'Current mirrors & differential amps', 'Op-amp circuits & oscillators', 'Control: transfer functions, block diagrams, SFG', 'Transient/steady-state, Routh-Hurwitz', 'Bode, Nyquist, root locus, PID, state variables', 'Complex analysis + vector analysis'],
    ['Random processes & PSD', 'AM modulation & demodulation', 'FM, spectra, superheterodyne', 'Information theory', 'PCM & digital modulation (ASK/PSK/FSK/QAM)', 'ISI, matched filter, BER, Hamming, CRC', "Maxwell's equations & plane waves", 'Transmission lines & Smith chart', 'Waveguides, optical fibres, antennas', 'General aptitude', 'Full mock + analysis', 'Full mock + weak-area revision'],
  ];
  const GATEHRS = [5, 8, 10, 12];

  const DEEP = [
    'How GPS knows where you are', 'How GSM carries your call', 'How Wi-Fi finds your router', 'How Bluetooth pairing works', 'How a USB-C charger negotiates power', 'How a touchscreen feels your finger', 'How an SD card stores bits', 'How a keyboard sends a key press', 'How QR codes hold data', 'How an RGB LED makes any colour', 'How a quartz crystal keeps time', 'How a Li-ion charger knows when to stop',
    'How CAN lets a car talk to itself', 'How a car key fob unlocks safely', 'How NFC tap-to-pay works', 'How a microwave heats food', 'How noise-cancelling headphones work', 'How a camera sensor captures a photo', 'How your phone knows which way is up', 'How a smart meter measures power', 'How an eSIM works', 'How an inverter makes AC', 'How wireless charging works', 'How a fingerprint sensor reads you',
    'How a solar cell makes electricity', 'How a MOSFET switches your phone on', 'How a photodiode sees light', 'How cruise control holds speed (PID)', 'How a drone stays level', 'How an AC holds the temperature', 'How a 3D printer moves so precisely', 'How an H-bridge drives a motor', 'How a smoke detector works', 'How a self-balancing scooter balances', 'How a hearing aid amplifies', 'How an elevator knows the floor',
    'How an FM radio tunes a station', 'How a modem squeezes data with QAM', 'How 4G/5G works', 'How error correction saves your data', 'How compression works (entropy)', 'How fibre internet works', 'How an antenna radiates', 'Wi-Fi 2.4 vs 5 GHz', 'How satellite internet works', 'How radar measures speed', 'How LoRa reaches so far', 'How an OTP SMS reaches you',
  ];

  const GATE_SUBJECTS = [
    { id: 'dig', name: 'Digital Circuits', cyc: 1, topics: ['Number representations', 'Combinational circuits', 'Sequential circuits', 'Data converters', 'Semiconductor memories', 'Computer organisation'] },
    { id: 'm1', name: 'Maths: Linear Algebra & Probability', cyc: 1, topics: ['Linear algebra', 'Probability & statistics'] },
    { id: 'nss', name: 'Networks, Signals & Systems', cyc: 2, topics: ['Circuit analysis', 'Sinusoidal steady state', 'Time/frequency analysis', 'LTI systems', 'Continuous-time signals', 'Discrete-time signals'] },
    { id: 'm2', name: 'Maths: Calculus & Diff. Equations', cyc: 2, topics: ['Calculus', 'Differential equations'] },
    { id: 'dev', name: 'Electronic Devices', cyc: 3, topics: ['Energy bands', 'Carrier transport', 'PN, Zener, BJT, MOSFET', 'LED, photodiode, solar cell'] },
    { id: 'ana', name: 'Analog Circuits', cyc: 3, topics: ['Diode circuits', 'BJT & MOSFET amplifiers', 'Op-amp circuits'] },
    { id: 'ctl', name: 'Control Systems', cyc: 3, topics: ['Transfer function & block diagrams', 'Transient & steady state', 'Stability: Routh, Nyquist', 'Bode, root locus, PID', 'State variables'] },
    { id: 'm3', name: 'Maths: Complex & Vector Analysis', cyc: 3, topics: ['Complex analysis', 'Vector analysis'] },
    { id: 'com', name: 'Communications', cyc: 4, topics: ['Random processes', 'Analog communications', 'Information theory', 'Digital communications'] },
    { id: 'emt', name: 'Electromagnetics', cyc: 4, topics: ["Maxwell's equations", 'Plane waves', 'Transmission lines', 'Waveguides, fibres, antennas'] },
    { id: 'ga', name: 'General Aptitude', cyc: 4, topics: ['Verbal', 'Quantitative', 'Analytical & spatial'] },
  ];

  const GYM = ['Rest & stretch', 'Lower body', 'Upper push', 'Active recovery: yoga, walk, posture', 'Lower body', 'Upper pull', 'Full body'];

  const CYCLES = [
    { n: 1, name: 'Foundations', line: 'Understand the machine', start: '2027-01-04', trip: 'Trip 1' },
    { n: 2, name: 'Talk to the world', line: 'Protocols + swimming', start: '2027-04-05', trip: 'Trip 2' },
    { n: 3, name: 'Multitasking', line: 'RTOS + GATE core', start: '2027-07-05', trip: 'Trip 3' },
    { n: 4, name: 'Bring it together', line: 'Capstone + GATE revision', start: '2027-10-04', trip: 'Trip 4' },
  ];

  const MILESTONES = {
    1: [['Crochet class done', 'g-skills'], ['GPIO driver from scratch', 'g-embedded'], ['Sleeping by 12:15', 'g-sleep'], ['Gym 20 of 24 days', 'g-gym']],
    2: [['Layered architecture understood', 'g-embedded'], ['UART ring buffer working', 'g-embedded'], ['Sleeping by 11:00', 'g-sleep'], ['4 explainers filmed', 'g-speak']],
    3: [['Sensor logger on GitHub', 'g-github'], ['Digital Circuits done', 'g-gate'], ['First weight check vs baseline', 'g-weight']],
    4: [['Trip 1', 'g-trips'], ['Swimming starts', 'g-skills'], ['I2C driver', 'g-embedded']],
    5: [['Swimming basics', 'g-skills'], ['SPI + DMA', 'g-embedded'], ['Networks done', 'g-gate']],
    6: [['Sensor hub project', 'g-github'], ['Signals & Systems done', 'g-gate'], ['First LinkedIn tech post', 'g-content']],
    7: [['Trip 2', 'g-trips'], ['RTOS: your own mini scheduler', 'g-embedded']],
    8: [['FreeRTOS queues and mutexes', 'g-embedded'], ['Devices + Analog done', 'g-gate'], ['Register for GATE 2028', 'g-gate'], ['Check the GATE 2028 syllabus for changes', 'g-gate']],
    9: [['Control Systems done', 'g-gate'], ['Team knowledge-share talk', 'g-speak']],
    10: [['Trip 3', 'g-trips'], ['Geared bike lessons', 'g-skills'], ['Capstone begins', 'g-embedded']],
    11: [['Geared bike ✓', 'g-skills'], ['Communications + EMT done', 'g-gate'], ['Weekly mock tests', 'g-gate']],
    12: [['Capstone shipped', 'g-github'], ['Revision complete', 'g-gate'], ['Year-in-review reel', 'g-content'], ['Trip 4', 'g-trips']],
  };

  const routine = {
    v: 2,
    week: [
      { id: 'r1', t: '{wake}', title: 'Wake, water, sunlight', low: 'Wake + water, no snooze', goal: 'g-sleep', habit: 'h-wake' },
      { id: 'r2', t: '+10', title: '10-min meditation + 5-min posture drill', low: '3 deep breaths + 1 stretch', goal: 'g-mind', habit: 'h-medit' },
      { id: 'r3', t: '+30', title: 'GATE block (45 min): {gateDay}', low: '15 min of flashcards on {gate}', goal: 'g-gate', morning: true, study: 'gate' },
      { id: 'r4', t: '{ready}', title: 'Get ready — outfit already laid out · protein breakfast', low: 'The neat backup outfit', goal: 'g-presence' },
      { id: 'r5', t: '8:50', title: 'Temple → office', low: 'Temple, 2 minutes is enough', goal: 'g-mind', habit: 'h-temple' },
      { id: 'r6', t: 'Office', title: 'Embedded with Claude (60–90 min): {embDay}', low: 'Read only the 10-year-old analogy for: {embDay}', goal: 'g-embedded', study: 'emb' },
      { id: 'r7', t: 'Lunch', title: 'Deep-dive (15 min): {deep} · today: {deepDay}', low: 'Read a one-paragraph summary of: {deep}', goal: 'g-deep', study: 'deep' },
      { id: 'r8', t: '6:15', title: 'Gym — {gym} (straight from office, never home first)', low: '20-min walk + 10-min stretch', goal: 'g-gym', habit: 'h-move' },
      { id: 'r9', t: '8:15', title: 'Dinner with protein', low: 'Dinner with protein', goal: 'g-food', habit: 'h-protein' },
      { id: 'r10', t: '8:45', title: '{evening}', low: '{eveningLow}', goal: '{eveningGoal}', study: 'evening' },
      { id: 'r11', t: '9:45', title: 'Prep tomorrow (outfit, bottle, bag) · skincare · 2-min speaking recording · 3-line journal', low: 'Bottle + outfit only', goal: 'g-presence', habit: 'h-prep' },
      { id: 'r14', t: '10:00', title: 'Manifestation session (20 min)', low: '5-min gratitude list', goal: 'g-mind', days: [3] },
      { id: 'r12', t: '10:15', title: 'Phone leaves the bedroom · crochet or read', low: 'Phone leaves the bedroom', goal: 'g-reels', habit: 'h-reels' },
      { id: 'r13', t: '{bed}', title: 'Lights out', low: 'Lights out', goal: 'g-sleep', habit: 'h-sleep' },
    ],
    sun: [
      { id: 's1', t: 'Morning', title: 'Slow wake, water, sunlight — no alarm guilt', low: 'Water + sunlight', goal: 'g-sleep' },
      { id: 's2', t: 'Late morning', title: 'Rest, trip, class or a café hop — have fun', low: 'One small fun thing', goal: 'g-skills' },
      { id: 's3', t: 'Afternoon', title: 'Family time', low: 'Family time', goal: 'g-family' },
      { id: 's4', t: '4:00', title: 'Weekly review (30 min) in Reflect', low: '10-min quick review', goal: 'g-mind' },
      { id: 's5', t: '5:00', title: 'Film your 60-sec explainer: {deep}', low: 'Record audio only', goal: 'g-speak' },
      { id: 's6', t: '6:00', title: 'Manifestation session (20 min)', low: '5-min gratitude list', goal: 'g-mind' },
      { id: 's7', t: '7:00', title: 'Plan the week\'s outfits and meals', low: 'Plan Monday only', goal: 'g-presence' },
      { id: 's8', t: '9:45', title: 'Night-before prep', low: 'Bottle + outfit', goal: 'g-presence', habit: 'h-prep' },
      { id: 's9', t: '{bed}', title: 'Lights out', low: 'Lights out', goal: 'g-sleep', habit: 'h-sleep' },
    ],
  };

  const habits = [
    { id: 'h-sleep', name: 'In bed by tonight\'s target', low: 'Within 30 min of target', goal: 'g-sleep' },
    { id: 'h-wake', name: 'Up on time, no snooze', low: 'Up within 15 min', goal: 'g-sleep' },
    { id: 'h-move', name: 'Gym or movement', low: '20-min walk + stretch', goal: 'g-gym' },
    { id: 'h-protein', name: 'Protein at every meal', low: 'Protein at 2 meals', goal: 'g-food' },
    { id: 'h-water', name: 'Water bottle finished', low: 'Half the bottle', goal: 'g-food' },
    { id: 'h-medit', name: 'Meditate 10 min', low: '3 deep breaths', goal: 'g-mind' },
    { id: 'h-temple', name: 'Temple visit', low: '2-minute visit', goal: 'g-mind' },
    { id: 'h-posture', name: 'Posture drill', low: 'One wall stand', goal: 'g-posture' },
    { id: 'h-speak', name: '2-min speaking recording', low: 'Read aloud 1 min', goal: 'g-speak' },
    { id: 'h-skin', name: 'Skincare AM + PM', low: 'Cleanse + moisturise', goal: 'g-presence' },
    { id: 'h-reels', name: 'Reels under 20 min', low: 'Under 40 min', goal: 'g-reels' },
    { id: 'h-prep', name: 'Night-before prep', low: 'Bottle + outfit', goal: 'g-presence' },
    { id: 'h-journal', name: '3-line journal', low: 'One line', goal: 'g-mind' },
  ];

  const ms = (arr) => arr.map((t, i) => ({ id: 'm' + i, t, done: false }));
  const path = (list, start) => list.map((t, i) => ({ id: 't' + (start + i), t, done: false }));

  const goals = [
    { id: 'g-sleep', area: 'body', prio: 'p1', title: 'Reset sleep to 11pm – 6:30am', w: { type: 'sleep', startBed: '01:30', targetBed: '23:00', shift: 20, from: '2026-12-16', log: {} } },
    { id: 'g-gym', area: 'body', prio: 'p1', title: 'Strength train 5× a week', w: { type: 'streak', habit: 'h-move', perWeek: 5, yearTarget: 240 } },
    { id: 'g-weight', area: 'body', prio: 'p1', title: 'Gain healthy weight and muscle', w: { type: 'weight', start: null, target: null, logs: [] }, note: 'Set the target with your doctor.' },
    { id: 'g-food', area: 'body', prio: 'p1', title: 'Eat to grow: protein every meal, 3 meals + 2 snacks', w: { type: 'habits', habits: ['h-protein', 'h-water'] } },
    { id: 'g-pcod', area: 'body', prio: 'p1', title: 'Regular cycles with your doctor\'s plan', w: { type: 'checklist', items: ms(['Blood panel done (D, B12, iron, thyroid)', 'Doctor check-in · Q1', 'Doctor check-in · Q2', 'Doctor check-in · Q3', 'Doctor check-in · Q4', 'Cycle tracking set up', 'Gym plan cleared with doctor']) } },
    { id: 'g-reels', area: 'mind', prio: 'p1', title: 'Reels detox: create more than you consume', w: { type: 'screen', cap: 20, log: {} } },
    { id: 'g-embedded', area: 'career', prio: 'p2', title: 'Embedded systems from first principles', w: { type: 'path', items: path(EMB.flat(), 0) } },
    { id: 'g-gate', area: 'gate', prio: 'p2', title: 'GATE EC 2028', w: { type: 'subjects', subjects: GATE_SUBJECTS.map((s) => ({ ...s, done: s.topics.map(() => false) })) } },
    { id: 'g-deep', area: 'gate', prio: 'p2', title: 'One deep-dive topic a week, explained like you\'re talking to a 10-year-old', w: { type: 'path', items: path(DEEP, 0) } },
    { id: 'g-analog', area: 'career', prio: 'p2', title: 'Finish the analog hardware components course by 31 Dec 2026', w: { type: 'checklist', items: ms(['Work out how many lessons are left', 'Finish all remaining lessons', 'Do the exercises and assignments', 'One-page summary for each component', 'Course complete by 31 Dec']) }, note: 'December is for this course only. Embedded software starts on 4 January.' },
    { id: 'g-github', area: 'career', prio: 'p2', title: 'Portfolio: embedded-from-scratch on GitHub', w: { type: 'checklist', items: ms(['Repo created', 'Sensor logger pushed', 'Sensor hub pushed', 'RTOS project pushed', 'Capstone pushed', 'Portfolio post written']) } },
    { id: 'g-office', area: 'career', prio: 'p3', title: 'Zero unplanned leaves', w: { type: 'leaves', total: 34, planned: 0, unplanned: 0, sick: 0 } },
    { id: 'g-presence', area: 'presence', prio: 'p3', title: 'Put-together, every single day', w: { type: 'checklist', items: ms(['5-piece office capsule', 'Two go-to hairstyles', 'Accessories set (watch, rings, earrings)', 'Hair colour done', 'Skincare routine locked in', 'Outfit + hair under 15 min']) } },
    { id: 'g-speak', area: 'presence', prio: 'p3', title: 'Speak clearly and confidently', w: { type: 'tally', items: [{ id: 'x', t: 'Explainers filmed', n: 0, target: 48 }, { id: 'c', t: 'Explained to a colleague', n: 0, target: 9 }, { id: 'tk', t: 'Talks given', n: 0, target: 2 }] } },
    { id: 'g-posture', area: 'presence', prio: 'p3', title: 'Stand tall: fix the hunch', w: { type: 'habits', habits: ['h-posture'] } },
    { id: 'g-content', area: 'presence', prio: 'p3', title: 'Create content: tech explainers + glow-up', w: { type: 'tally', items: [{ id: 'li', t: 'LinkedIn posts', n: 0, target: 18 }, { id: 'ig', t: 'Instagram reels', n: 0, target: 24 }] } },
    { id: 'g-mind', area: 'mind', prio: '', title: 'Meditate, manifest, temple', w: { type: 'habits', habits: ['h-medit', 'h-temple', 'h-journal'] } },
    { id: 'g-skills', area: 'create', prio: '', title: 'New skills with my hands', w: { type: 'badges', items: ms(['Crochet · Jan', 'Swimming · Apr–May', 'Geared bike · Oct–Nov', 'Pottery or art workshop', 'Second workshop', 'Third workshop', 'Fourth workshop']) } },
    { id: 'g-cafe', area: 'create', prio: '', title: 'A café hop every month', w: { type: 'tally', items: [{ id: 'cf', t: 'Café hops', n: 0, target: 12 }] } },
    { id: 'g-save', area: 'money', prio: '', title: 'Save 55–60% every month', w: { type: 'rate', target: 55, months: {} } },
    { id: 'g-trips', area: 'money', prio: '', title: 'Four trips + Sunday day-trips', w: { type: 'trips', fund: 0, goal: null, day: 0, trips: [1, 2, 3, 4].map((n) => ({ id: 'tr' + n, t: 'Trip ' + n, where: '', when: ['Mar 29 – Apr 4', 'Jun 28 – Jul 4', 'Sep 27 – Oct 3', 'Dec 27 – Jan 2'][n - 1], done: false })) } },
    { id: 'g-budget', area: 'money', prio: '', title: 'Self-care budget under ₹4,000 a month', w: { type: 'budget', cap: 4000, spent: {} } },
    { id: 'g-invest', area: 'money', prio: '', title: 'Emergency fund, then a monthly investment', w: { type: 'checklist', items: ms(['Auto-transfer savings on payday', 'Separate trip fund', 'Emergency fund: 3 months of expenses', 'Emergency fund: 6 months', 'Start a simple monthly investment']) } },
    { id: 'g-family', area: 'people', prio: '', title: 'Show up for my people', w: { type: 'tally', items: [{ id: 'fs', t: 'Family Sundays', n: 0, target: 48 }, { id: 'ch', t: 'Colleague chais', n: 0, target: 24 }, { id: 'fr', t: 'Friend meet-ups', n: 0, target: 12 }] } },
  ];

  const week0 = ms(['Renew gym membership', 'Book doctor visit + ask about a blood panel', 'Hair colour', 'Message the crochet teacher about January dates', 'Reels app timer + charging spot outside the bedroom', 'Finish the analog hardware components course by 31 Dec', 'Start the sleep shift tonight']);

  const prep = ['Outfit laid out', 'Water bottle filled', 'Bag packed (ID, charger, notes)', 'Accessories chosen', 'Hair plan for tomorrow', 'Gym bag ready'];

  const RULES = [
    ['Never miss twice', 'Missing one day is life. Missing two is the start of a new habit.'],
    ['The low-energy version counts', 'The minimum beats zero. Keep the streak alive.'],
    ['Office → gym, never home first', 'Home means bed. Bed means no gym.'],
    ['85% is a winning week', 'Measure the actions you did, not the results you got.'],
    ['Decide the night before', 'Morning-you should have nothing left to negotiate.'],
    ['You are done starting over', 'The 1:30am version of you had years to prove it works. It didn\'t.'],
  ];

  return { AREAS, wheel, prios, EMB, GATEW, GATEHRS, DEEP, GYM, CYCLES, MILESTONES, routine, habits, goals, week0, prep, RULES };
})();
