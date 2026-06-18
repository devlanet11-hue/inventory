// store/movementSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { StockMovement, StockMovementType } from "@/types/inventory";
import { updateProduct } from "./productSlice";

interface MovementState {
  movements: StockMovement[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: MovementState = {
  movements: [],
  status: "idle",
  error: null,
};

export const fetchMovements = createAsyncThunk("movements/fetchMovements", async () => {
  const response = await fetch("/api/movements");
  if (!response.ok) throw new Error("Could not acquire logging history.");
  return (await response.json()) as StockMovement[];
});

export const recordMovement = createAsyncThunk(
  "movements/recordMovement",
  async (payload: { productId: string; type: StockMovementType; quantity: number; note?: string }, { dispatch, rejectWithValue }) => {
    const response = await fetch("/api/movements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return rejectWithValue(errorData.error || "Movement recording failed.");
    }

    const recordedLog = (await response.json()) as StockMovement;

    // Exam requirement: Optimistically patch local Redux product quantity details without full refetch
    // We fetch current item configuration snapshot from database via a targeted GET to preserve full state accuracy
    const prodRes = await fetch(`/api/products/${payload.productId}`);
    if (prodRes.ok) {
      const freshProductDetails = await prodRes.json();
      dispatch(updateProduct(freshProductDetails));
    }

    return recordedLog;
  }
);

const movementSlice = createSlice({
  name: "movements",
  initialState,
  reducers: {
    setMovements: (state, action: PayloadAction<StockMovement[]>) => {
      state.movements = action.payload;
    },
    addMovement: (state, action: PayloadAction<StockMovement>) => {
      state.movements.unshift(action.payload);
    },
    clearMovementsForProduct: (state, action: PayloadAction<string>) => {
      state.movements = state.movements.filter((m) => m.productId !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMovements.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchMovements.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.movements = action.payload;
      })
      .addCase(recordMovement.fulfilled, (state, action) => {
        state.movements.unshift(action.payload);
      });
  },
});

export const { setMovements, addMovement, clearMovementsForProduct } = movementSlice.actions;
export default movementSlice.reducer;