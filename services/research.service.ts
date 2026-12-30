import api from "@/services/api";
import type {ResearchRequest,ResearchResponse,} from "@/types/research";

export const runAutonomousResearch = async ( data: ResearchRequest): Promise<ResearchResponse> => {
  const response = await api.post<ResearchResponse>( "/research/run", data,
    {
      timeout: 180000,
    }
  );

  return response.data;
};
