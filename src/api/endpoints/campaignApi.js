import {
  apiSlice,
  createCrudEndpoints,
  createCrudApi,
} from "../apiSlice.js";
import axiosInstance from "../server/axiosInstance.js";
import { handleRequest } from "../server/apiHandler.js";

/**
 * ⚡ RTK Query Endpoints for Campaigns
 */
export const campaignApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    ...createCrudEndpoints(builder, {
      tag: "Campaign",
      url: "/api/campaigns",
      singular: "campaign",
      plural: "campaigns",
    }),

    getCampaignTemplates: builder.query({
      query: (channel = "sms") => ({
        url: "/api/campaigns/templates",
        method: "GET",
        params: { channel },
      }),
    }),

    getAudienceRecipients: builder.query({
      query: (params = {}) => ({
        url: "/api/campaigns/recipients",
        method: "GET",
        params,
      }),
    }),

    sendCampaign: builder.mutation({
      query: (data) => ({
        url: "/api/campaigns/send",
        method: "POST",
        data,
      }),
      invalidatesTags: [{ type: "Campaign", id: "LIST" }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetCampaignsQuery,
  useLazyGetCampaignsQuery,
  useGetCampaignByIdQuery,
  useCreateCampaignMutation,
  useUpdateCampaignMutation,
  useDeleteCampaignMutation,
  useBulkDeleteCampaignsMutation,
  useGetCampaignTemplatesQuery,
  useLazyGetCampaignTemplatesQuery,
  useGetAudienceRecipientsQuery,
  useLazyGetAudienceRecipientsQuery,
  useSendCampaignMutation,
} = campaignApi;

// Generic Axios CRUD API helpers
const crud = createCrudApi("/api/campaigns");
export const getCampaignsApi = crud.getAll;
export const getCampaignByIdApi = crud.getById;
export const createCampaignApi = crud.create;
export const updateCampaignApi = crud.update;
export const deleteCampaignApi = crud.delete;
export const bulkDeleteCampaignsApi = crud.bulkDelete;

export const getTemplatesApi = (channel = "sms") =>
  handleRequest(() =>
    axiosInstance.get("/api/campaigns/templates", { params: { channel } })
  );

export const getAudienceRecipientsApi = (params = {}) =>
  handleRequest(() =>
    axiosInstance.get("/api/campaigns/recipients", { params })
  );

export const sendCampaignApi = (data) =>
  handleRequest(() => axiosInstance.post("/api/campaigns/send", data));

export default {
  getCampaigns: getCampaignsApi,
  getCampaignById: getCampaignByIdApi,
  createCampaign: createCampaignApi,
  updateCampaign: updateCampaignApi,
  deleteCampaign: deleteCampaignApi,
  bulkDeleteCampaigns: bulkDeleteCampaignsApi,
  getTemplates: getTemplatesApi,
  getAudienceRecipients: getAudienceRecipientsApi,
  sendCampaign: sendCampaignApi,
  campaignApi,
};
