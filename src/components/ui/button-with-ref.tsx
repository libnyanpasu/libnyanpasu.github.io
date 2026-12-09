import { Button, type ButtonProps } from "@nyanpasu/ui";
import { forwardRef, type ComponentType, type Ref } from "react";

const RefButton = Button as unknown as ComponentType<
  ButtonProps & { ref?: Ref<HTMLButtonElement> }
>;

export const ButtonWithRef = forwardRef<HTMLButtonElement, ButtonProps>(
  function ButtonWithRef(props, ref) {
    return <RefButton {...props} ref={ref} />;
  },
);
