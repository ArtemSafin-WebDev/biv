import Accordion from "../classes/components/Accordion";
import Slider from "../classes/components/Slider";
import Tabs from "../classes/components/Tabs";
import { DESKTOP_BREAKPOINT, MOBILE_BREAKPOINT, TABLET_BREAKPOINT } from "../constants/breakpoints";

export default function insurance() {
  const root = document.querySelector<HTMLElement>(".insurance-page");
  if (!root) return;
  const header = root.querySelector<HTMLElement>(".page-header");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const stackedTypes = window.matchMedia(`(max-width: ${DESKTOP_BREAKPOINT}px)`);

  const selectors = {
    root: "[data-insurance-tabs]",
    btn: "[data-insurance-tab]",
    item: "[data-insurance-panel]",
  };

  root.querySelectorAll<HTMLElement>(selectors.root).forEach((group) => {
    const buttons = Array.from(group.querySelectorAll<HTMLButtonElement>(selectors.btn))
      .filter((button) => button.closest(selectors.root) === group);
    const initialIndex = buttons.findIndex((button) => button.getAttribute("aria-selected") === "true");
    const isTypeGroup = group.hasAttribute("data-insurance-type-tabs");
    let panelAnimation: Animation | undefined;

    new Tabs(group, {
      selectors,
      initialIndex: Math.max(0, initialIndex),
      onTabChange: (oldPanel, newPanel, index) => {
        if (!oldPanel || oldPanel === newPanel) return;

        if (isTypeGroup) {
          oldPanel.inert = true;
          newPanel.inert = false;

          const button = buttons[index];
          // Collapsing a card above the selected option can move it behind the header.
          const keepButtonVisible = () => {
            if (
              button.getAttribute("aria-selected") === "true" &&
              button.getBoundingClientRect().top < (header?.getBoundingClientRect().bottom ?? 0)
            ) {
              button.scrollIntoView({ block: "nearest", behavior: "instant" });
            }
          };

          keepButtonVisible();
          if (stackedTypes.matches && !reducedMotion.matches) {
            const transitions = group.getAnimations({ subtree: true }).filter(
              (animation) =>
                animation instanceof CSSTransition && animation.transitionProperty === "grid-template-rows"
            );
            if (transitions.length) {
              void Promise.allSettled(transitions.map((animation) => animation.finished)).then(keepButtonVisible);
            }
          }
        }

        panelAnimation?.cancel();
        if (reducedMotion.matches || (isTypeGroup && stackedTypes.matches)) return;

        const content = isTypeGroup
          ? newPanel.querySelector(".insurance-type-card__content") ?? newPanel
          : newPanel;
        const isDescription = newPanel.matches(".insurance-type-card__description");
        panelAnimation = content.animate(
          [{ opacity: 0.35 }, { opacity: 1 }],
          { duration: isDescription ? 180 : 260, easing: "ease-out" }
        );
      },
    });
  });

  const platform = root.querySelector<HTMLElement>(".insurance-platform");
  if (platform) {
    const showTwoCards = window.matchMedia(`(min-width: ${TABLET_BREAKPOINT + 1}px)`);
    let activeSlide = 0;
    const createPlatformSlider = () => new Slider(platform, {
      initialSlide: activeSlide,
      onSlideChange: (swiper) => {
        activeSlide = swiper.activeIndex;
      },
      ...(showTwoCards.matches
        ? { slidesPerView: 2 }
        : { effect: "fade", crossFade: true }),
    });
    let platformSlider = createPlatformSlider();

    showTwoCards.addEventListener("change", () => {
      platformSlider.destroy();
      platformSlider = createPlatformSlider();
    });
  }

  const team = root.querySelector<HTMLElement>(".insurance-team");
  if (team) {
    new Slider(team, {
      slidesPerView: 1,
      grid: { rows: 1 },
      setWrapperSize: true,
      breakpoints: {
        [MOBILE_BREAKPOINT + 1]: { slidesPerView: 2, grid: { rows: 1 } },
        [TABLET_BREAKPOINT + 1]: { slidesPerView: 1, grid: { rows: 2 } },
        [DESKTOP_BREAKPOINT + 1]: { slidesPerView: 2, grid: { rows: 1 } },
      },
    });
  }

  root.querySelectorAll(".insurance-accordion__list").forEach((list) => {
    const group: Accordion[] = [];

    list.querySelectorAll<HTMLElement>(".insurance-accordion__item").forEach((item) => {
      group.push(new Accordion(item, group, {
        btnSelector: ".insurance-accordion__button",
        dropdownSelector: ".insurance-accordion__dropdown",
      }));
    });
  });
}
