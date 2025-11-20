import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { 
  JourneyEntry, 
  InsertJourneyEntry,
  SpiritualMilestone,
  InsertSpiritualMilestone,
  DailyReflection,
  InsertDailyReflection
} from "@shared/schema";

export function useJourneyData(sessionId: string) {
  const {
    data: journeyEntries,
    isLoading: entriesLoading,
  } = useQuery({
    queryKey: ["/api/journey", sessionId],
    queryFn: () => apiRequest("GET", `/api/journey/${sessionId}`).then(r => r.json()) as Promise<JourneyEntry[]>,
  });

  const {
    data: milestones,
    isLoading: milestonesLoading,
  } = useQuery({
    queryKey: ["/api/milestones", sessionId],
    queryFn: () => apiRequest("GET", `/api/milestones/${sessionId}`).then(r => r.json()) as Promise<SpiritualMilestone[]>,
  });

  const {
    data: reflections,
    isLoading: reflectionsLoading,
  } = useQuery({
    queryKey: ["/api/reflections", sessionId],
    queryFn: () => apiRequest("GET", `/api/reflections/${sessionId}`).then(r => r.json()) as Promise<DailyReflection[]>,
  });

  return {
    journeyEntries,
    milestones,
    reflections,
    isLoading: entriesLoading || milestonesLoading || reflectionsLoading,
  };
}

export function useCreateJourneyEntry(sessionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: InsertJourneyEntry) => 
      apiRequest("POST", "/api/journey", data).then(r => r.json()) as Promise<JourneyEntry>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journey", sessionId] });
    },
  });
}

export function useCreateMilestone(sessionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: InsertSpiritualMilestone) => 
      apiRequest("POST", "/api/milestones", data).then(r => r.json()) as Promise<SpiritualMilestone>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/milestones", sessionId] });
    },
  });
}

export function useCreateReflection(sessionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: InsertDailyReflection) => 
      apiRequest("POST", "/api/reflections", data).then(r => r.json()) as Promise<DailyReflection>,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reflections", sessionId] });
    },
  });
}