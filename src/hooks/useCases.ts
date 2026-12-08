import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export type Case = {
  id: string;
  case_number: string;
  title: string;
  description: string;
  status: "open" | "closed" | "pending" | "archived";
  severity: "Low" | "Medium" | "High" | "Critical";
  created_at: string;
  updated_at: string;
};

const CASE_REQUEST_TIMEOUT_MS = 12000;

export function useCases() {
  return useQuery({
    queryKey: ["cases"],
    retry: false,
    staleTime: 30000,
    refetchOnWindowFocus: false,
    networkMode: "always",
    queryFn: async ({ signal }) => {
      if (!isSupabaseConfigured()) {
        throw new Error("Supabase configuration is missing. Contact the administrator.");
      }

      const controller = new AbortController();
      let timer: ReturnType<typeof setTimeout> | undefined;
      let rejectCancellation: (reason: Error) => void = () => {};
      const cancellation = new Promise<never>((_, reject) => {
        rejectCancellation = reject;
      });
      const onAbort = () => {
        controller.abort();
        rejectCancellation(new Error("Case request cancelled."));
      };
      signal.addEventListener("abort", onAbort, { once: true });

      try {
        if (signal.aborted) onAbort();
        const timeout = new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            reject(new Error("Case request timed out. Check your connection and retry."));
            controller.abort();
          }, CASE_REQUEST_TIMEOUT_MS);
        });
        const request = async () => {
          const { data, error } = await supabase
            .from("cases")
            .select("*")
            .order("created_at", { ascending: false })
            .abortSignal(controller.signal);
          if (error) throw new Error(error.message || "Unable to load cases.");
          return (data ?? []) as Case[];
        };
        return await Promise.race([cancellation, timeout, request()]);
      } finally {
        if (timer !== undefined) clearTimeout(timer);
        signal.removeEventListener("abort", onAbort);
      }
    },
  });
}

export function useCase(id: string) {
  return useQuery({
    queryKey: ["case", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cases")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as Case;
    },
    enabled: !!id,
  });
}

export function useCreateCase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newCase: Partial<Case>) => {
      const { data, error } = await supabase
        .from("cases")
        .insert([newCase])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
    },
  });
}
export function useDeleteCase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("cases")
        .delete()
        .eq("id", id);

      if (error) throw error;
      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
    },
  });
}

export function useUpdateCase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...patch }: { id: string } & Partial<Case>) => {
      const { data, error } = await supabase
        .from("cases")
        .update(patch)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      queryClient.invalidateQueries({ queryKey: ["case", variables.id] });
    },
  });
}

