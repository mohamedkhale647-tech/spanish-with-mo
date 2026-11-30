import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@/lib/useServerFn";
import { saveWork } from "@/lib/server-fns";

export function useSubmitWork() {
  const submit = useServerFn(saveWork);
  return useMutation({
    mutationFn: (payload) => submit({ data: payload }),
  });
}
