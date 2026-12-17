export type CriticalMotion = 'tui-pop' | 'signal-wave' | 'halo-bloom' | 'edge-flash'

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')

function animateElement(element: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
  return element.animate(keyframes, options)
}

function cancelCriticalAnimations(card: HTMLElement) {
  if (!card) return;

  [card, ...card.querySelectorAll(
    '.notification-avatar, .critical-card-wave, .critical-card-glow, .critical-card-edge'
  )].forEach((element) => {
    element.getAnimations().forEach((animation) => animation.cancel());
  });
}

async function playTuiCriticalPop(card: HTMLElement) {
  if (!card || motionPreference.matches) return;
  cancelCriticalAnimations(card);

  const params = {
    start: 1,
    middle: 1.035,
    end: 1,
    duration: 180,
    easing: 'ease-in-out'
  };

  const firstPhase = animateElement(
    card,
    [
      {transform: `scale(${params.start})`},
      {transform: `scale(${params.middle})`}
    ],
    {
      duration: params.duration,
      easing: params.easing,
      fill: 'forwards'
    }
  );

  firstPhase.id = 'critical-session-pop-enter';

  try {
    await firstPhase.finished;
  } catch {
    return;
  }

  const secondPhase = animateElement(
    card,
    [
      {transform: `scale(${params.middle})`},
      {transform: `scale(${params.end})`}
    ],
    {
      duration: params.duration,
      easing: params.easing,
      fill: 'forwards'
    }
  );

  secondPhase.id = 'critical-session-pop-settle';

  try {
    await secondPhase.finished;
  } catch {}
}

function playSignalWave(card: HTMLElement) {
  if (!card || motionPreference.matches) return;

  const icon = card.querySelector('.notification-avatar');
  const [wave] = card.querySelectorAll('.critical-card-wave');
  cancelCriticalAnimations(card);

  if (icon) {
    animateElement(
      icon,
      [
        {transform: 'scale(1)'},
        {offset: .32, transform: 'scale(.99)'},
        {offset: .64, transform: 'scale(1.01)'},
        {transform: 'scale(1)'}
      ],
      {
        duration: 720,
        easing: 'cubic-bezier(0.2, 0, 0, 1)'
      }
    );
  }

  if (wave) {
    animateElement(
      wave,
      [
        {opacity: 0, transform: 'scale(.96)', filter: 'blur(0)'},
        {offset: .2, opacity: .14, transform: 'scale(1)', filter: 'blur(0)'},
        {offset: .62, opacity: .08, transform: 'scale(1.14)', filter: 'blur(.5px)'},
        {opacity: 0, transform: 'scale(1.26)', filter: 'blur(1px)'}
      ],
      {
        duration: 920,
        delay: 60,
        easing: 'cubic-bezier(0.2, 0, 0, 1)'
      }
    );
  }
}

function playHaloBloom(card: HTMLElement) {
  if (!card || motionPreference.matches) return;

  const glow = card.querySelector('.critical-card-glow');
  cancelCriticalAnimations(card);
  if (!glow) return;

  animateElement(
    glow,
    [
      {opacity: 0, transform: 'scale(.985)', filter: 'blur(5px)'},
      {offset: .28, opacity: .72, transform: 'scale(1)', filter: 'blur(0)'},
      {offset: .58, opacity: .42, transform: 'scale(1.012)', filter: 'blur(0)'},
      {opacity: 0, transform: 'scale(1.035)', filter: 'blur(4px)'}
    ],
    {
      duration: 720,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
    }
  );
}

function playEdgeFlash(card: HTMLElement) {
  if (!card || motionPreference.matches) return;

  const edge = card.querySelector('.critical-card-edge');
  cancelCriticalAnimations(card);
  if (!edge) return;

  animateElement(
    edge,
    [
      {opacity: 0, transform: 'scaleY(.24)', filter: 'blur(3px)'},
      {offset: .24, opacity: 1, transform: 'scaleY(1)', filter: 'blur(0)'},
      {offset: .62, opacity: .86, transform: 'scaleY(1)', filter: 'blur(0)'},
      {opacity: 0, transform: 'scaleY(.76)', filter: 'blur(2px)'}
    ],
    {
      duration: 620,
      easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)'
    }
  );
}

export function playCriticalAccent(card: HTMLElement, variant: CriticalMotion) {
  const players = {
    'tui-pop': playTuiCriticalPop,
    'signal-wave': playSignalWave,
    'halo-bloom': playHaloBloom,
    'edge-flash': playEdgeFlash
  };

  (players[variant] || playTuiCriticalPop)(card);
}
