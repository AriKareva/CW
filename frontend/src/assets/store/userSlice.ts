import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UserProfile } from '../types/user';
import mockUser from '../mocks/user.json';

interface UserState extends UserProfile {
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  ...mockUser,
  loading: false,
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    updateProfile: (state, action: PayloadAction<Partial<UserProfile>>) => {
      Object.assign(state, action.payload);
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const { updateProfile, setError, clearError } = userSlice.actions;
export default userSlice.reducer;