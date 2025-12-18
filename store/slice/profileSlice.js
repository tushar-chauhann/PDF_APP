import { createSlice } from "@reduxjs/toolkit";

const profileSlice = createSlice({
  name: "profile",
  initialState: {
    loading: false,
    profile: null,
    error: null,
  },

  reducers: {
    fetchProfileRequest(state) {
      state.loading = true;
    },

    fetchProfileSuccess(state, action) {
      state.loading = false;
      state.profile = action.payload;
      state.error = null;
    },

    fetchProfileFail(state, action) {
      state.loading = false;
      state.error = action.payload;
    },

    updateProfileRequest(state) {
      state.loading = true;
    },

    updateProfileSuccess(state, action) {
      state.loading = false;
      state.profile = action.payload;
      state.error = null;
    },

    updateProfileFail(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchProfileRequest,
  fetchProfileSuccess,
  fetchProfileFail,
  updateProfileRequest,
  updateProfileSuccess,
  updateProfileFail,
} = profileSlice.actions;

export default profileSlice.reducer;
