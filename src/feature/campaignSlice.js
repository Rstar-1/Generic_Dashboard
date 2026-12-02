import { createAsyncThunk } from "@reduxjs/toolkit";
import { createEntitySlice } from "./sliceHelper.js";
import {
  getCampaignsApi,
  getCampaignByIdApi,
  createCampaignApi,
  updateCampaignApi,
  deleteCampaignApi,
  bulkDeleteCampaignsApi,
  getTemplatesApi,
  getAudienceRecipientsApi,
  sendCampaignApi,
  campaignApi,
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
} from "../api/endpoints/campaignApi.js";

export {
  campaignApi,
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
};

export const normalizeCampaign = (c) => {
  if (!c || typeof c !== "object") return c;
  const id = c.id || (c._id?.$oid ? c._id.$oid : c._id) || "";
  return {
    ...c,
    _id: c._id || id,
    id: String(id),
    name: c.name || c.campaignName || "Campaign",
    channel: String(c.channel || "whatsapp").toLowerCase(),
    templateType: String(c.templateType || "promotion").toLowerCase(),
    status: c.status || "draft",
  };
};

export const sendCampaign = createAsyncThunk(
  "campaigns/sendCampaign",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await sendCampaignApi(payload);
      return res?.data !== undefined ? res.data : res;
    } catch (err) {
      return rejectWithValue(err?.message || "Failed to send campaign");
    }
  }
);

export const fetchCampaignTemplates = createAsyncThunk(
  "campaigns/fetchTemplates",
  async (channel = "sms", { rejectWithValue }) => {
    try {
      const res = await getTemplatesApi(channel);
      return res?.data !== undefined ? res.data : res;
    } catch (err) {
      return rejectWithValue(err?.message || "Failed to fetch templates");
    }
  }
);

export const fetchAudienceRecipients = createAsyncThunk(
  "campaigns/fetchRecipients",
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await getAudienceRecipientsApi(params);
      return res?.data !== undefined ? res.data : res;
    } catch (err) {
      return rejectWithValue(err?.message || "Failed to fetch recipients");
    }
  }
);

const entity = createEntitySlice({
  name: "campaigns",
  itemKey: "campaigns",
  singular: "campaign",
  plural: "campaigns",
  api: {
    getAll: getCampaignsApi,
    getById: getCampaignByIdApi,
    create: createCampaignApi,
    update: updateCampaignApi,
    delete: deleteCampaignApi,
    bulkDelete: bulkDeleteCampaignsApi,
  },
  normalizer: normalizeCampaign,
  initialExtraState: {
    isSending: false,
    sendError: null,
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendCampaign.pending, (state) => {
        state.isSending = true;
        state.sendError = null;
      })
      .addCase(sendCampaign.fulfilled, (state, action) => {
        state.isSending = false;
        const item = normalizeCampaign(action.payload);
        if (item && item.id) {
          state.campaigns = [
            item,
            ...state.campaigns.filter((c) => c.id !== item.id),
          ];
        }
      })
      .addCase(sendCampaign.rejected, (state, action) => {
        state.isSending = false;
        state.sendError = action.payload || "Failed to send campaign";
      });
  },
  customHookMethods: {
    send: (dispatch) => (payload) => dispatch(sendCampaign(payload)),
  },
});

export const {
  fetchCampaigns: getCampaigns,
  fetchCampaignById: getCampaignById,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  bulkDeleteCampaigns,
} = entity.thunks;

export const {
  clearCampaignError,
  setCurrentCampaign,
  setCampaignsDirectly,
} = entity.actions;

export const {
  selectCampaigns,
  selectCampaignsLoading,
  selectCampaignsError,
  selectCampaignsTotal,
  selectCampaignsPage,
  selectCampaignsLimit,
  selectCampaignsTotalPages,
  selectCampaignsPagination,
  selectCurrentCampaign,
} = entity.selectors;

export const campaignSlice = entity.slice;
export const useCampaigns = entity.useHook;

export default entity.reducer;
