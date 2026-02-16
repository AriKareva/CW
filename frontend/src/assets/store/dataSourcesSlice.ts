import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { DataSource } from '../types/dataSource';
import mockDataSources from '../mocks/dataSources.json';

interface DataSourcesState {
  list: DataSource[];
  loading: boolean;
  error: string | null;
}

const initialState: DataSourcesState = {
  list: mockDataSources as DataSource[],
  loading: false,
  error: null,
};

const dataSourcesSlice = createSlice({
  name: 'dataSources',
  initialState,
  reducers: {
    addDataSource: (state, action: PayloadAction<DataSource>) => {
      state.list.push(action.payload);
    },
    updateDataSource: (state, action: PayloadAction<DataSource>) => {
      const index = state.list.findIndex(ds => ds.id === action.payload.id);
      if (index !== -1) state.list[index] = action.payload;
    },
    removeDataSource: (state, action: PayloadAction<string>) => {
      state.list = state.list.filter(ds => ds.id !== action.payload);
    },
    testDataSource: (state, action: PayloadAction<string>) => {
      // просто заглушка, результат обрабатывается в компоненте через уведомление
    },
  },
});

export const { addDataSource, updateDataSource, removeDataSource, testDataSource } = dataSourcesSlice.actions;
export default dataSourcesSlice.reducer;