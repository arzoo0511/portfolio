// React renders MathML but its types leave the elements out.
import type { DetailedHTMLProps, HTMLAttributes } from "react";

type Tag = DetailedHTMLProps<HTMLAttributes<Element>, Element> & { display?: string; mathvariant?: string };

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      math: Tag;
      mi: Tag;
      mn: Tag;
      mo: Tag;
      mrow: Tag;
      mfrac: Tag;
      mover: Tag;
      msub: Tag;
      msubsup: Tag;
    }
  }
}
