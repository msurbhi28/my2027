/* Daily topics: each week = 4 subtopics (Mon–Thu) + a hands-on lab. Friday and Saturday are generated (reference/PYQs and teach-back/revision). */
window.TOPICS = (() => {
  const E = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => l.split(' | '));
  const EMB = E(`
  What a microcontroller is: CPU, flash, RAM and peripherals on one chip | The memory map: every peripheral lives at an address | What happens after reset: stack pointer, reset handler, startup file | The vector table: the CPU's phone book of interrupt handlers | Step from reset to main() in the debugger and open the startup file and linker script
  Pointers to fixed addresses: talking to a register | volatile: why the compiler must not "optimise" hardware reads | Bit manipulation: set, clear, toggle and test with masks | const, static and fixed-width types (uint32_t) | Write SET_BIT/CLEAR_BIT macros and turn the LED on by writing RCC and GPIO registers directly
  Where code and data live: .text, .rodata, .data, .bss | Stack vs heap: who uses which, and what an overflow looks like | The linker script: how sections are placed in flash and RAM | Reading the .map file: finding the biggest functions and variables | Create globals, statics and locals and find each one in the .map file and the memory view
  Inside a GPIO pin: MODER, OTYPER, PUPDR, ODR, IDR | Clock gating: why nothing works until RCC enables it | Designing a driver API: init, write, read, toggle | Structs over registers: the GPIO_TypeDef pattern | Write gpio.c and gpio.h from scratch: LED blink and button read, no HAL
  Why layers? Change the board without rewriting the app | Target/HAL layer vs BSP: chip-specific vs board-specific | Service layer: reusable logic like debouncing and timing | Application layer and header files as contracts | Refactor your code into app/, service/, bsp/ and target/ folders with led and button services
  Polling vs interrupts: waiting at the door vs a doorbell | The NVIC: enabling, priorities and pending bits | EXTI: turning a pin change into an interrupt | Writing safe ISRs: short, volatile flags, no blocking | Button press via an EXTI interrupt toggles the LED, with a debounce flag
  How a timer counts: prescaler, ARR and counter | Timer interrupts for precise periodic work | PWM: duty cycle and how LEDs and motors "see" it | Input capture: measuring a pulse width | Fade the LED with PWM and blink at exactly 1 Hz with a timer interrupt
  How UART sends bits: start, data, parity, stop, baud rate | Polling transmit and receive | Interrupt-driven UART | Ring buffers: a circular queue between the ISR and main | printf over UART to your PC, then an interrupt + ring-buffer echo program
  How an ADC turns voltage into a number: SAR, resolution, reference | Sampling time, channels and scan mode | DAC basics: numbers back into voltage | DMA first look: moving data without the CPU | Read a potentiometer or the internal temperature sensor and print it over UART
  Core registers: R0–R12, SP, LR, PC, xPSR | Thread vs handler mode, MSP vs PSP | The pipeline and why some instructions take longer | Exceptions, SysTick and fault handlers | Set SysTick to a 1 ms tick, build delay_ms(), and inspect registers inside an interrupt
  Requirements: what the logger must do | Architecture diagram: which module lives in which layer | Module interfaces: write the headers first | Timing plan: sample rate, timer and buffers | Build the logger: timer-triggered ADC → ring buffer → UART, every layer separate
  Code review checklist: naming, magic numbers, comments | A good README with a block diagram | Git basics: commits, branches, .gitignore for CubeIDE | Script your 60-second explainer of the logger | Push the logger to GitHub and record a short demo
  Two wires, many devices: SDA, SCL and addresses | Start, stop, ACK/NACK and why the lines are open-drain | Reading an I2C timing diagram | Clock stretching and common bus problems | Scan the I2C bus and print every device address found
  STM32 I2C registers: CR1, CR2, SR1, SR2, DR | Master transmit, step by step | Master receive and the tricky last-byte NACK | Error handling: timeouts, bus errors, arbitration loss | Write i2c_master_send() and i2c_master_receive() from scratch
  Reading a sensor datasheet: register map and power-up sequence | Register read/write helpers on top of your driver | Converting raw data into real units | Putting the sensor driver in the BSP layer | Read a real I2C sensor you own and print its values
  SPI: two shift registers swapping bits | Clock polarity and phase: the four SPI modes | Chip select and multiple devices | Full duplex: why every write is also a read | Loop MOSI to MISO with a wire and check the bytes come back
  SPI registers: CR1, CR2, SR, DR | Blocking transmit and receive | Interrupt-driven SPI | Reading an SPI device's datasheet | SPI driver talking to a real SPI device (display, flash or a second board)
  DMA streams, channels and request mapping | Peripheral-to-memory, memory-to-peripheral, memory-to-memory | Circular mode and half/full-transfer interrupts | Caches and coherency basics | Memory-to-memory DMA copy, timed against a CPU loop
  UART transmit with DMA | UART receive with DMA + idle-line detection | ADC continuous conversion with circular DMA | Double buffering: process one half while DMA fills the other | Stream ADC samples to the PC with DMA and no CPU copying
  Why cars use CAN: one bus, many ECUs | Frames, IDs and arbitration: the lowest ID wins | Bit timing, transceivers and termination | Filters and mailboxes on STM32 bxCAN | CAN loopback mode: send and receive frames on one board
  State machines: states, events, transitions | switch-case state machines in C | Table-driven state machines | Event queues: decoupling ISRs from logic | Rewrite the button/LED app as a state machine: off, on, blinking, fading
  The clock tree: HSI, HSE, PLL, AHB, APB | Configuring the PLL for full speed | Sleep, Stop and Standby modes | Wake-up sources and measuring current | Run at max clock, then sleep and wake on a button press
  Sensor hub requirements and architecture | What runs in ISRs and what runs in main | Data format and a packet protocol over UART | Error handling and recovery | Build the hub: I2C + SPI sensors → state machine → UART packets
  Refactor: remove duplication between drivers | Document every module's API | A simple command interface over UART | Script your explainer of the hub | Push the sensor hub to GitHub and record a demo
  Super-loop limits: one slow job delays everything | What "real-time" really means: deadlines, not speed | Tasks, scheduler and tick: the big picture | Preemptive vs cooperative scheduling | Write a super-loop with 3 jobs and measure how one slow job breaks timing
  What a "context" is: registers + stack | Exception entry: what the hardware saves for you | PendSV and why it has the lowest priority | MSP for the kernel, PSP for tasks | Step through an exception entry and watch the stacked registers
  Task control blocks and separate stacks | Preparing a fake stack frame for a new task | SysTick triggers PendSV: round-robin switching | Idle task and blocking delays | Build your own 3-task round-robin scheduler
  FreeRTOS source layout and the port layer | FreeRTOSConfig.h: the settings that matter | Creating tasks with xTaskCreate | Starting the scheduler and the idle hook | Two FreeRTOS tasks blinking two LEDs at different rates
  Task states: running, ready, blocked, suspended | Priorities and preemption in practice | vTaskDelay vs vTaskDelayUntil | Stack sizing and high-water marks | Three tasks at different priorities printing their states over UART
  Queues: tasks passing notes safely | Blocking send/receive with timeouts | Queue of structs vs queue of pointers | The producer-consumer pattern | A button task sends events through a queue to an LED task
  Binary semaphores: a signal | Counting semaphores: a pool of resources | Giving from an ISR: the FromISR APIs | Deferred interrupt processing | An ISR gives a semaphore and a task does the heavy work
  Shared resources and race conditions | Mutex vs binary semaphore | Priority inversion: the Mars Pathfinder story | Priority inheritance and deadlocks | Two tasks printing to UART: show the garbled output, then fix it with a mutex
  Interrupt priorities vs configMAX_SYSCALL_INTERRUPT_PRIORITY | Task notifications: the fastest signal | Stream and message buffers | Keeping ISRs tiny | UART receive ISR → task notification → command-parser task
  Software timers and the timer service task | One-shot vs auto-reload timers | Event groups: waiting for several things at once | Choosing the right sync primitive | Heartbeat LED on a software timer; an event group waits for two sensors
  heap_1 to heap_5: which one to use | Static allocation with xTaskCreateStatic | Stack-overflow detection hooks | Run-time stats: who is using the CPU | Turn on the overflow hook and print a task CPU-usage table
  Design: turning the sensor hub into tasks | Choosing queues, mutexes and priorities | Testing timing under load | Script your explainer: an RTOS is a kitchen with one chef | Port the sensor hub to FreeRTOS, push it to GitHub, record a demo
  Pick the capstone idea and write requirements | Block diagram: hardware and software | Layered architecture diagram | Risk list: what could go wrong | Write the requirements and architecture diagram into the repo
  Header-first design: every module's API | Error codes and return conventions | Configuration headers vs hard-coding | Mocking hardware for testing | Create every .h file with documented APIs, no implementation yet
  BSP for the capstone board | Reusing your I2C, SPI and UART drivers | A driver for any new peripheral | Bring-up checklist | Bring up every peripheral the capstone needs
  Service layer: filtering, protocols, storage | Data flow between services | Non-blocking design | Logging and debug prints | Implement the service layer on top of the BSP
  Mapping services to RTOS tasks | Priorities and the timing budget | Inter-task communication plan | Watchdog integration | Application tasks running on FreeRTOS
  Debugger power tools: watchpoints and live expressions | HardFault: read the stacked PC to find the bug | Logic analyser and oscilloscope basics | printf vs SWO/ITM tracing | Cause a HardFault on purpose and trace it to the exact line
  Code size and RAM from the map file | Compiler optimisation levels | Profiling with a GPIO toggle or the DWT cycle counter | Fixed-point vs floating-point on Cortex-M4 | Cut 10% of flash or RAM and measure one function's cycles
  What a bootloader does | Flash layout: bootloader + application | Jumping to the app: vector table relocation | Updating firmware over UART | A minimal bootloader that jumps to your app
  Why unit-test embedded C | Unity and Ceedling basics | Testing logic on your laptop, off the board | Test-driven bug fixes | Write unit tests for one service module
  Reading your own code like a stranger | Refactoring safely | MISRA-style rules worth following | Static analysis tools | Refactor two modules and clear the static-analysis warnings
  A README that sells the project | Architecture and sequence diagrams | Build and flash instructions | Lessons-learned write-up | Finish the docs folder
  Plan the demo video | Write the portfolio post | Prepare to present it at work | Your year in embedded: what you now understand | Record the demo and publish the portfolio post`);

  const G = E(`
  Binary, octal, hex and conversions | Signed numbers: 1's and 2's complement, overflow | Floating-point representation basics | Boolean algebra laws and De Morgan's theorem
  SOP, POS and canonical forms | K-maps up to 4 variables with don't-cares | Static CMOS NAND, NOR and inverter | NAND-only and NOR-only implementations
  Half and full adders, ripple-carry adder | Carry look-ahead adder and comparators | Implementing functions with a multiplexer | Decoders, encoders and code converters
  SR and D latches | JK, T and D flip-flops, characteristic tables | Asynchronous (ripple) counters | Synchronous counters and mod-N design
  Shift registers: SISO, SIPO, PISO, PIPO | Ring and Johnson counters | Mealy vs Moore machines | Sequence detector design
  Propagation and contamination delay | Setup and hold time | Critical path and maximum clock frequency | Hold violations and clock skew
  Sample and hold circuits | DACs: weighted resistor and R-2R ladder | ADC types: flash, SAR, dual-slope | Resolution, quantisation error, conversion time
  ROM, SRAM and DRAM cells | Memory organisation and address decoding | Machine instructions and addressing modes | ALU, data path, control unit and pipelining
  Matrix algebra, determinants and inverse | Rank of a matrix | Linear equations: existence and uniqueness | Vector spaces, basis, linear independence
  Eigenvalues and eigenvectors | Properties of eigenvalues: trace and determinant | Cayley-Hamilton theorem | Mixed linear algebra problems
  Combinatorics and basic probability | Conditional probability and Bayes' theorem | Random variables, mean and variance | Binomial, Poisson, exponential, normal distributions
  Mean, median, mode, standard deviation | Joint and conditional distributions | Correlation and regression | Mixed Digital + Maths problems
  Node analysis | Mesh analysis | Superposition | Source transformation and dependent sources
  Thevenin's theorem | Norton's theorem | Maximum power transfer | Reciprocity and wye-delta transformation
  Phasors and impedance | Sinusoidal steady-state analysis | Complex power and power factor | Series and parallel resonance
  RC and RL step response | RLC transients: damping cases | Initial and final conditions | Time-constant problems
  Laplace transform basics | Solving circuits with Laplace | Two-port parameters: Z, Y, h, ABCD | Interconnecting two-port networks
  LTI properties: linearity, causality, stability | Impulse response | Convolution, continuous and discrete | Poles, zeros, group and phase delay
  Fourier series | Fourier transform and its properties | Frequency response of LTI systems | Parseval's theorem and energy
  Nyquist sampling theorem | Aliasing | Reconstruction and interpolation | Sampling problems
  DTFT | DFT and FFT basics | z-transform and region of convergence | Inverse z-transform and system analysis
  FIR filters and linear phase | IIR filters | Filter design: windowing and bilinear transform | Mixed signals problems
  Mean value theorems | Definite and improper integrals | Partial derivatives, maxima and minima | Multiple integrals and Taylor series
  First-order linear ODEs | Higher-order ODEs: CF and PI | Euler-Cauchy and variation of parameters | PDEs: separation of variables
  Energy bands: conductors, semiconductors, insulators | Intrinsic and extrinsic semiconductors | Carrier concentration and the Fermi level | Direct vs indirect band gap
  Drift current, mobility and resistivity | Diffusion current and the Einstein relation | Generation and recombination | Continuity and Poisson equations
  PN junction in equilibrium | Forward/reverse bias and the diode equation | Junction capacitance and breakdown | Zener diode
  BJT operation and regions | MOS capacitor: accumulation, depletion, inversion | MOSFET I-V characteristics | MOSFET scaling; LED, photodiode, solar cell
  Clipper circuits | Clamper circuits | Half-wave and full-wave rectifiers | Filters and ripple
  BJT biasing | MOSFET biasing | Small-signal models | CE/CS amplifier gain and frequency response
  Current mirrors | Differential amplifiers | CMRR | Multistage amplifiers
  Ideal op-amp: inverting, non-inverting, summer | Integrator, differentiator, active filters | Schmitt trigger and oscillators | Miller compensation and phase margin
  Feedback and transfer functions | Block diagram reduction | Signal flow graphs and Mason's gain formula | Control system components
  First and second-order time response | Steady-state error and error constants | Routh-Hurwitz criterion | Transient specs: rise time, overshoot, settling
  Bode plots, gain and phase margin | Nyquist criterion | Root locus | Compensators, PID and state-variable models
  Analytic functions and Cauchy-Riemann | Cauchy's integral theorem and formula | Taylor/Laurent series and residues | Gradient, divergence, curl; Gauss, Green, Stokes
  Stationary random processes | Autocorrelation and power spectral density | White noise properties | Random signals through LTI systems
  AM: DSB-FC and modulation index | DSB-SC and SSB | AM demodulation: envelope and coherent | AM power and bandwidth
  FM and PM basics | Carson's rule and FM spectra | FM demodulation | Superheterodyne receiver and image frequency
  Entropy and information | Source coding: Huffman and Shannon-Fano | Mutual information | Channel capacity theorem
  PCM: sampling, quantisation, SNR | DPCM and delta modulation | ASK, FSK, PSK | QAM, constellations and bandwidth
  ISI and Nyquist pulse shaping | Matched filter receiver | MAP and ML detection, BER | Hamming codes and CRC
  Maxwell's equations: differential and integral | Boundary conditions | Wave equation and plane waves | Poynting vector and skin depth
  Reflection, refraction, polarisation | Transmission-line equations and Z0 | Impedance matching and transformation | Smith chart and S-parameters
  Rectangular waveguides | Circular waveguides and optical fibres | Dipole and monopole antennas | Linear antenna arrays
  Verbal aptitude | Quantitative aptitude | Analytical reasoning | Spatial aptitude and data interpretation
  Full mock test #1 (3 hours) | Mock analysis: list every mistake | Re-learn your two weakest topics | Sectional test on weak subjects
  Full mock test #2 | Mock analysis | Formula sheets: final pass | Light revision and rest`);

  const W0 = {
    '-3': { emb: ['What a microcontroller is, the 10-year-old version', 'Tour of your Nucleo board: MCU, ST-LINK, headers', 'Datasheet vs reference manual: what each one is for', 'Install STM32CubeIDE and connect the board', 'Blink the on-board LED (HAL is fine this once) to prove the toolchain works'], gate: ['Read the EC syllabus and mark what you already know', 'Exam pattern: marks, negative marking, NAT questions', 'Collect previous-year papers (last 10 years)', 'Set up one notebook per subject'] },
    '-2': { emb: ['C refresher: pointers and addresses', 'C refresher: structs, unions and typedef', 'Bitwise operators: & | ^ ~ << >>', 'How C becomes a binary: preprocess, compile, assemble, link', 'Small laptop C programs using bitwise operations on uint32_t'], gate: ['Binary and hex warm-up', 'Logic gates refresher', 'Matrix basics refresher', 'Probability basics refresher'] },
    '-1': { emb: ['Hex and binary fluency for register work', 'What a register is: a row of switches', 'Memory-mapped I/O: why writing an address lights an LED', 'Finding a register in the reference manual', "Find the RCC and GPIO register addresses for your board's LED pin and write them down"], gate: ['10 easy Digital previous-year questions to see where you stand', '10 easy Maths previous-year questions', 'Make your GATE 2028 study tracker', 'Rest and plan the year'] },
  };

  const ANGLES = ['The problem it solves', 'The big idea in one analogy', "What's inside: the parts", 'One use, step by step', 'Limits, numbers and surprises', 'Write your 60-second script'];

  function embRes(c, w) {
    const ARM = 'FastBit: ARM Cortex-M3/M4 course · Joseph Yiu, The Definitive Guide to ARM Cortex-M3 and M4';
    const MCU1 = 'FastBit MCU1 (driver development) · your board\'s reference manual';
    const MCU2 = 'FastBit MCU2 (timers, PWM, CAN, low power) · reference manual';
    const NOV = 'Carmine Noviello, Mastering STM32 · reference manual';
    const MES = 'Elecia White, Making Embedded Systems';
    const RTOS = 'Mastering the FreeRTOS Real Time Kernel (free on freertos.org) · FastBit FreeRTOS course';
    const T = [
      [ARM, ARM, ARM, MCU1, MES, ARM, MCU2, MCU1, NOV, ARM, MES, MES],
      [MCU1, MCU1, MCU1, MCU1, MCU1, NOV, NOV, MCU2, MES, MCU2, MES, MES],
      [RTOS, ARM, ARM, RTOS, RTOS, RTOS, RTOS, RTOS, RTOS, RTOS, RTOS, RTOS],
      [MES, MES, MCU1, MES, RTOS, ARM, NOV, 'FastBit: STM32 custom bootloader course', 'James Grenning, Test-Driven Development for Embedded C', MES, MES, MES],
    ];
    return (T[c] || [])[w] || 'Your board\'s reference manual';
  }
  function gateRes(c, w) {
    const GR = 'B.S. Grewal, Higher Engineering Mathematics';
    const T = [
      [...Array(8).fill('M. Morris Mano, Digital Design'), GR, GR, GR, GR],
      [...Array(5).fill('Hayt & Kemmerly, Engineering Circuit Analysis'), ...Array(5).fill('Oppenheim & Willsky, Signals and Systems'), GR, GR],
      [...Array(4).fill('Streetman & Banerjee, Solid State Electronic Devices'), ...Array(4).fill('Sedra & Smith, Microelectronic Circuits'), ...Array(3).fill('Nagrath & Gopal, Control Systems Engineering'), GR],
      [...Array(6).fill('B.P. Lathi, Modern Digital and Analog Communication Systems'), ...Array(3).fill('Hayt & Buck, Engineering Electromagnetics'), 'Previous-year aptitude questions', 'Full-length mock tests', 'Full-length mock tests'],
    ];
    return ((T[c] || [])[w] || 'Previous-year questions') + ' · NPTEL lectures · GATE EC previous-year questions';
  }
  return { EMB, G, W0, ANGLES, embRes, gateRes };
})();
