import { useEffect, useRef, useState } from "react";
import { applyPageCustomization, splitTypographyProps, usePageTypography, type LandingPageCustomization } from "./pageTypography";

const SANDBOX = "allow-downloads allow-forms allow-modals allow-popups allow-same-origin allow-scripts allow-top-navigation-by-user-activation";

export type LandingPageFrameProps = {
  className?: string;
  sourceUrl: string;
  srcDoc?: string;
  style?: React.CSSProperties;
  title: string;
  customization?: LandingPageCustomization;
};

export type LandingPageProps = Omit<LandingPageFrameProps, "sourceUrl" | "title" | "customization">;

/**
 * A frame that loads a complete authored landing page inside an iframe.
 * The page is never rewritten — customization is applied as an overlay
 * stylesheet + optional font link appended to the frame's own <head>.
 */
export function LandingPageFrame({
  className = "",
  customization,
  sourceUrl,
  srcDoc,
  style,
  title,
}: LandingPageFrameProps) {
  const [ready, setReady] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    applyPageCustomization(frameRef.current, customization);
  }, [customization]);

  return (
    <div
      className={`threeui-background landing-page-frame${className ? ` ${className}` : ""}`}
      data-state={ready ? "ready" : "loading"}
      style={{
        position: "relative",
        overflow: "hidden",
        background: "#080808",
        pointerEvents: "auto",
        ...style,
      }}
    >
      <iframe
        ref={frameRef}
        title={title}
        {...(srcDoc ? { srcDoc: srcDoc } : { src: sourceUrl })}
        sandbox={SANDBOX}
        loading="eager"
        onLoad={(e) => {
          applyPageCustomization(e.currentTarget, customization);
          setReady(true);
        }}
        style={{
          position: "absolute",
          inset: 0,
          display: "block",
          width: "100%",
          height: "100%",
          border: 0,
          background: "#080808",
        }}
      />
    </div>
  );
}

/**
 * Build a typed landing page component from a recipe + a static URL.
 */
export function createLandingPage<
  T extends LandingPageProps & { headingFont?: string; bodyFont?: string; headingWeight?: string; bodyWeight?: string; primaryColor?: string; headingSize?: number; bodySize?: number; headingLetterSpacing?: number },
>({
  recipe,
  title,
  sourceUrl,
}: {
  recipe: import("./pageTypography").PageTypographyRecipe;
  title: string;
  sourceUrl: string;
}) {
  return function LandingPage(props: T) {
    const [typographyProps, frameProps] = splitTypographyProps(props);
    const customization = usePageTypography(recipe, typographyProps);
    return <LandingPageFrame {...frameProps} customization={customization} title={title} sourceUrl={sourceUrl} />;
  };
}