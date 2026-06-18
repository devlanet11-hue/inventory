// store/productSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { Product, InventoryFilters } from "@/types/inventory";

interface ProductState {
  products: Product[];
  filters: InventoryFilters;
  selectedProduct: Product | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialFilters: InventoryFilters = {
  category: "all",
  search: "",
  lowStockOnly: false,
  minPrice: null,
  maxPrice: null,
};

const initialState: ProductState = {
  products: [],
  filters: initialFilters,
  selectedProduct: null,
  status: "idle",
  error: null,
};

// Async Thunks
export const fetchProducts = createAsyncThunk("products/fetchProducts", async () => {
  const response = await fetch("/api/products");
  if (!response.ok) throw new Error("Failed to fetch product catalog.");
  return (await response.json()) as Product[];
});

export const createProduct = createAsyncThunk("products/createProduct", async (newProduct: Omit<Product, "id" | "createdAt" | "updatedAt">, { rejectWithValue }) => {
  const response = await fetch("/api/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newProduct),
  });
  if (!response.ok) {
    const errorData = await response.json();
    return rejectWithValue(errorData.error || "Failed to append product.");
  }
  return (await response.json()) as Product;
});

export const editProduct = createAsyncThunk("products/editProduct", async ({ id, updatedFields }: { id: string; updatedFields: Partial<Product> }, { rejectWithValue }) => {
  const response = await fetch(`/api/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updatedFields),
  });
  if (!response.ok) {
    const errorData = await response.json();
    return rejectWithValue(errorData.error || "Failed to update item.");
  }
  return (await response.json()) as Product;
});

export const deleteProduct = createAsyncThunk("products/deleteProduct", async (id: string, { dispatch, rejectWithValue }) => {
  const response = await fetch(`/api/products/${id}`, { method: "DELETE" });
  if (!response.ok) {
    const errorData = await response.json();
    return rejectWithValue(errorData.error || "Failed deletion routine.");
  }
  // Exam requirement: Dispatch action to clear matching movements from movement slice
  dispatch(clearMovementsForProduct(id));
  return id;
});

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.products = action.payload;
    },
    addProduct: (state, action: PayloadAction<Product>) => {
      state.products.push(action.payload);
    },
    updateProduct: (state, action: PayloadAction<Product>) => {
      const idx = state.products.findIndex((p) => p.id === action.payload.id);
      if (idx !== -1) state.products[idx] = action.payload;
    },
    removeProduct: (state, action: PayloadAction<string>) => {
      state.products = state.products.filter((p) => p.id !== action.payload);
    },
    setFilters: (state, action: PayloadAction<Partial<InventoryFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialFilters;
    },
    setSelectedProduct: (state, action: PayloadAction<Product | null>) => {
      state.selectedProduct = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.products = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Something went wrong.";
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.products.push(action.payload);
      })
      .addCase(editProduct.fulfilled, (state, action) => {
        const idx = state.products.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) state.products[idx] = action.payload;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter((p) => p.id !== action.payload);
      });
  },
});

export const { setProducts, addProduct, updateProduct, removeProduct, setFilters, clearFilters, setSelectedProduct } = productSlice.actions;
export default productSlice.reducer;

// Forward declaration signature to satisfy compile safety requirements before movementSlice loads
import { clearMovementsForProduct } from "./movementSlice";