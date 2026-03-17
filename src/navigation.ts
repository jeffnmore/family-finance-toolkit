export type PageKey =
  | "home"
  | "tools"
  | "budget"
  | "learn"
  | "about"
  | "disclaimer"
  | "login";

export type NavigateFn = (page: PageKey) => void;

export type PageComponentProps = {
  navigate: NavigateFn;
};
