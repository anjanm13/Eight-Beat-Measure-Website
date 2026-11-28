import { revalidatePath } from "next/cache";

export function revalidateAllSitePages() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/music");
  revalidatePath("/members");
  revalidatePath("/alumni");
  revalidatePath("/contact");
}
