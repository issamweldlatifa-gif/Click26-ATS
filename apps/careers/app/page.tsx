import { redirect } from "next/navigation";
import { DEFAULT_LOCALE } from "@click26/shared";

export default function RootRedirect() {
  redirect(`/${DEFAULT_LOCALE}`);
}
