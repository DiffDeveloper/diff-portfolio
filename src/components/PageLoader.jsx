import { useEffect } from "react";

export default function PageLoader({ onFinish }) {
  useEffect(() => {
    try {
      sessionStorage.setItem("diff-intro", "seen");
    } catch {
      /* storage can be disabled */
    }
    const dismiss = () => onFinish(false);
    const timer = window.setTimeout(dismiss, 1450);
    window.addEventListener("keydown", dismiss);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", dismiss);
    };
  }, [onFinish]);
  return (
    <div
      className="page-loader"
      role="status"
      onPointerDown={() => onFinish(false)}
      onAnimationEnd={(e) => {
        if (e.animationName === "diff-intro") onFinish(false);
      }}
    >
      <div className="page-loader__content">
        <p>Initializing Experience</p>
        <b>Diff</b>
        <div aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  );
}
