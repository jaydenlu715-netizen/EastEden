// Adapted from Valentin Descombes / Codrops (MIT). See THIRD-PARTY.md.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export class DualWaveAnimation {
  constructor(wrapper, options = {}) {
    gsap.registerPlugin(ScrollTrigger);
    this.wrapper =
      wrapper instanceof Element ? wrapper : document.querySelector(wrapper);

    // Read config from data attributes
    const waveNumber = this.wrapper?.dataset.waveNumber
      ? parseFloat(this.wrapper.dataset.waveNumber)
      : 2;
    const waveSpeed = this.wrapper?.dataset.waveSpeed
      ? parseFloat(this.wrapper.dataset.waveSpeed)
      : 1;

    this.config = {
      waveNumber,
      waveSpeed,
      ...options,
    };

    this.currentImage = null;
  }

  init() {
    if (!this.wrapper) {
      console.warn("Wrapper not found");
      return;
    }

    this.leftColumn = this.wrapper.querySelector(".wave-column-left");
    this.rightColumn = this.wrapper.querySelector(".wave-column-right");

    if (!this.leftColumn || !this.rightColumn) {
      console.warn("Columns not found");
      return;
    }

    this.setupAnimation();
  }

  setupAnimation() {
    // Get texts from both columns
    this.leftTexts = gsap.utils.toArray(
      this.leftColumn.querySelectorAll(".animated-text")
    );
    this.rightTexts = gsap.utils.toArray(
      this.rightColumn.querySelectorAll(".animated-text")
    );

    this.thumbnail = this.wrapper.querySelector(".image-thumbnail");

    if (this.leftTexts.length === 0 || this.rightTexts.length === 0) return;

    // Create quick setters for smooth text animations
    this.leftQuickSetters = this.leftTexts.map((text) =>
      gsap.quickTo(text, "x", { duration: this.config.reduced ? 0 : 0.6, ease: "power4.out" })
    );

    this.rightQuickSetters = this.rightTexts.map((text) =>
      gsap.quickTo(text, "x", { duration: this.config.reduced ? 0 : 0.6, ease: "power4.out" })
    );

    // Calculate initial ranges and positions
    this.calculateRanges();
    this.setInitialPositions(this.leftTexts, this.leftRange, 1);
    this.setInitialPositions(this.rightTexts, this.rightRange, -1);

    // Setup scroll trigger
    this.setupScrollTrigger();
    this.thumbnail.addEventListener("load", this.alignImage);

    // Recalculate ranges on window resize
    this.resizeHandler = () => {
      this.calculateRanges();
      this.measure();
      this.scrollTrigger.refresh();
      this.render(this.scroller.scrollTop, true);
    };
    window.addEventListener("resize", this.resizeHandler);
  }

  calculateRanges() {
    // Calculate ranges based on column widths minus max element width
    const maxLeftTextWidth = Math.max(
      ...this.leftTexts.map((t) => t.offsetWidth)
    );
    const maxRightTextWidth = Math.max(
      ...this.rightTexts.map((t) => t.offsetWidth)
    );

    this.leftRange = {
      minX: 0,
      maxX: Math.max(0, this.leftColumn.offsetWidth - maxLeftTextWidth),
    };
    this.rightRange = {
      minX: 0,
      maxX: Math.max(0, this.rightColumn.offsetWidth - maxRightTextWidth),
    };
  }

  setInitialPositions(texts, range, multiplier) {
    const rangeSize = range.maxX - range.minX;

    texts.forEach((text, index) => {
      const initialPhase = this.config.waveNumber * index - Math.PI / 2;
      const initialWave = Math.sin(initialPhase);
      const initialProgress = (initialWave + 1) / 2;
      const startX = (range.minX + initialProgress * rangeSize) * multiplier;

      gsap.set(text, { x: startX });
    });
  }

  // Restrict smoothing to this overlay. A document-wide ScrollSmoother
  // would also intercept the portfolio wheel and reset the home scroll.
  setupScrollTrigger() {
    this.scroller = this.wrapper.closest('.wave-scroll');
    this.content = this.wrapper.parentElement;
    this.runway = this.scroller.querySelector('.wave-runway');
    this.alignImage = () => this.updateThumbnail(this.thumbnail, this.leftTexts[this.focusIndex]);
    this.measure();
    const {row,offset} = this.config.position.current;
    const resume = offset == null ? (row ? this.centerAt(row) : 0) : offset;
    this.scroller.scrollTop = resume;
    const cursor = {y: this.scroller.scrollTop};
    const nativeScroll = matchMedia('(pointer: coarse), (max-width: 1023px)');
    this.smoothTo = gsap.quickTo(cursor, "y", {
      duration: 1.5, ease: "expo.out", onUpdate: () => this.render(cursor.y)
    });
    this.scrollTrigger = ScrollTrigger.create({
      scroller: this.scroller,
      start: 0,
      end: () => this.scroller.scrollHeight - this.scroller.clientHeight,
      onUpdate: () => {
        const y = this.scroller.scrollTop;
        if (!this.config.reduced && !nativeScroll.matches) this.smoothTo(y);
        else {
          this.smoothTo.tween.pause();
          cursor.y=y;
          this.render(y);
        }
      }
    });
    this.render(this.scroller.scrollTop, true);
  }

  measure() {
    this.top = this.wrapper.offsetTop;
    this.height = this.wrapper.offsetHeight;
    this.viewport = this.scroller.clientHeight;
    this.runway.style.height = (this.top + this.height - this.viewport / 2) + "px";
  }

  centerAt(i) {
    const el = this.leftTexts[i];
    return this.top + el.offsetTop + el.offsetHeight / 2 - this.viewport / 2;
  }

  render(y, immediate=false) {
    this.content.style.transform = 'translate3d(0,'+(-y)+'px,0)';
    const progress = (this.viewport + y - this.top) / (this.viewport + this.height);
    this.handleScroll({progress});
    if(immediate || this.config.reduced) {
      [...this.leftQuickSetters,...this.rightQuickSetters].forEach(set=>set.tween.progress(1));
    }
    this.config.position.current = {row:this.focusIndex,offset:y};
  }

  handleScroll(self) {
    const globalProgress = self.progress;

    // Since left and right texts are always aligned, we only need to check one column
    const closestIndex = this.findClosestToViewportCenter();

    // Update both columns with their respective multipliers
    this.updateColumn(
      this.leftTexts,
      this.leftQuickSetters,
      this.leftRange,
      globalProgress,
      closestIndex,
      1
    );

    this.updateColumn(
      this.rightTexts,
      this.rightQuickSetters,
      this.rightRange,
      globalProgress,
      closestIndex,
      -1
    );

    // Get the focused text element for thumbnail update
    this.focusIndex = closestIndex;
    const focusedText = this.leftTexts[closestIndex];
    this.updateThumbnail(this.thumbnail, focusedText);
  }

  updateColumn(texts, setters, range, progress, focusedIndex, multiplier) {
    const rangeSize = range.maxX - range.minX;

    texts.forEach((text, index) => {
      const finalX =
        this.calculateWavePosition(index, progress, range.minX, rangeSize) *
        multiplier;

      setters[index](finalX);

      if (index === focusedIndex) {
        text.classList.add("focused");
      } else {
        text.classList.remove("focused");
      }
    });
  }

  updateThumbnail(thumbnail, focusedText) {
    if (!thumbnail || !focusedText) return;

    // Get image from left column (single source)
    let newImage = focusedText.dataset.image;

    // If focused text has no image, look for the same index in left column
    if (!newImage) {
      const focusedIndex = this.rightTexts.indexOf(focusedText);
      if (focusedIndex !== -1 && this.leftTexts[focusedIndex]) {
        newImage = this.leftTexts[focusedIndex].dataset.image;
      }
    }

    // Only change image if different
    if (newImage && this.currentImage !== newImage) {
      this.currentImage = newImage;
      thumbnail.src = newImage;
    }

    // Position thumbnail to stay centered in viewport, clamped to allow centering on first/last text
    const link = this.thumbnail.parentElement;
    if(link.getAttribute("href") !== focusedText.getAttribute("href")){
      link.setAttribute("href", focusedText.getAttribute("href"));
      link.setAttribute("aria-label", "Open " + focusedText.textContent);
      this.thumbnail.alt = focusedText.textContent;
    }
    const wrapperRect = this.wrapper.getBoundingClientRect();
    const viewportCenter = window.innerHeight / 2;
    const thumbnailHeight = thumbnail.offsetHeight;
    const wrapperHeight = this.wrapper.offsetHeight;

    // Calculate ideal Y position (centered in viewport)
    const idealY = viewportCenter - wrapperRect.top - thumbnailHeight / 2;

    // Clamp to allow image to overflow wrapper to center on first/last text
    const minY = -thumbnailHeight / 2;
    const maxY = wrapperHeight - thumbnailHeight / 2;
    const clampedY = Math.max(minY, Math.min(maxY, idealY));

    // Apply position directly without animation for perfect scroll sync
    gsap.set(link, { y: clampedY });
  }

  calculateWavePosition(index, globalProgress, minX, range) {
    const phase =
      this.config.waveNumber * index +
      this.config.waveSpeed * globalProgress * Math.PI * 2 -
      Math.PI / 2;
    const wave = Math.sin(phase);
    const cycleProgress = (wave + 1) / 2;
    return minX + cycleProgress * range;
  }

  findClosestToViewportCenter() {
    const viewportCenter = window.innerHeight / 2;
    let closestIndex = 0;
    let minDistance = Infinity;

    // Only check left column since left and right are always horizontally aligned
    this.leftTexts.forEach((text, index) => {
      const rect = text.getBoundingClientRect();
      const elementCenter = rect.top + rect.height / 2;
      const distance = Math.abs(elementCenter - viewportCenter);

      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = index;
      }
    });

    return closestIndex;
  }

  destroy() {
    this.thumbnail.removeEventListener("load", this.alignImage);
    this.smoothTo?.tween.kill();
    gsap.killTweensOf([...this.leftTexts,...this.rightTexts,this.thumbnail]);
    if (this.scrollTrigger) {
      this.scrollTrigger.kill();
    }
    if (this.resizeHandler) {
      window.removeEventListener("resize", this.resizeHandler);
    }
  }
}

