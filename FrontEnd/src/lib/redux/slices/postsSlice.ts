// src/lib/redux/slices/postsSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { IPost } from "@/types/post";
import { postService } from "@/lib/services/postService";

interface PaginatedPostsResult {
  data: IPost[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface PostsState {
  posts: IPost[];
  currentPost: IPost | null;
  currentPage: number;
  totalPages: number;
  totalPosts: number;
  limit: number;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null | undefined;
  detailStatus: "idle" | "loading" | "succeeded" | "failed";
  detailError: string | null;
}

const initialState: PostsState = {
  posts: [],
  currentPost: null,
  currentPage: 1,
  totalPages: 1,
  totalPosts: 0,
  limit: 10,
  status: "idle",
  error: null,
  detailStatus: "idle",
  detailError: null,
};

function extractErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null) {
    const err = error as {
      response?: { data?: { message?: string; error?: string } };
      message?: string;
    };
    const msg = err.response?.data?.message || err.response?.data?.error || err.message;
    if (typeof msg === "string" && msg.trim()) return msg;
  }
  return fallback;
}

export const fetchPosts = createAsyncThunk(
  "posts/fetchPosts",
  async (
    { page = 1, limit = 10, term }: { page?: number; limit?: number; term?: string },
    { rejectWithValue }
  ) => {
    try {
      return await postService.getPosts(page, limit, term);
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, "Erro ao carregar publicações."));
    }
  }
);

export const fetchPostById = createAsyncThunk<IPost, string, { rejectValue: string }>(
  "posts/fetchPostById",
  async (id, { rejectWithValue }) => {
    try {
      return await postService.getPostById(id);
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, "Erro ao carregar publicação."));
    }
  }
);

export const createNewPost = createAsyncThunk<IPost, Omit<IPost, "id">, { rejectValue: string }>(
  "posts/createNewPost",
  async (newPost, { rejectWithValue }) => {
    try {
      return await postService.createPost(newPost);
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, "Erro ao criar publicação."));
    }
  }
);

export const updatePost = createAsyncThunk<
  IPost,
  { id: string; data: Partial<IPost> },
  { rejectValue: string }
>("posts/updatePost", async ({ id, data }, { rejectWithValue }) => {
  try {
    return await postService.updatePost(id, data);
  } catch (error: unknown) {
    return rejectWithValue(extractErrorMessage(error, "Erro ao atualizar publicação."));
  }
});

export const deletePost = createAsyncThunk<string, string, { rejectValue: string }>(
  "posts/deletePost",
  async (id, { rejectWithValue }) => {
    try {
      await postService.deletePost(id);
      return id;
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, "Erro ao excluir publicação."));
    }
  }
);

const postsSlice = createSlice({
  name: "posts",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action: PayloadAction<PaginatedPostsResult>) => {
        state.status = "succeeded";
        state.posts = action.payload.data;
        state.currentPage = action.payload.page;
        state.totalPages = action.payload.totalPages;
        state.totalPosts = action.payload.total;
        state.limit = action.payload.limit;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          (action.payload as string) ||
          action.error.message ||
          "Erro ao carregar publicações.";
      })
      .addCase(fetchPostById.pending, (state) => {
        state.detailStatus = "loading";
        state.detailError = null;
      })
      .addCase(fetchPostById.fulfilled, (state, action: PayloadAction<IPost>) => {
        state.detailStatus = "succeeded";
        state.currentPost = action.payload;
        state.detailError = null;
      })
      .addCase(fetchPostById.rejected, (state, action) => {
        state.detailStatus = "failed";
        state.detailError =
          action.payload || action.error.message || "Erro ao carregar publicação.";
      })
      .addCase(createNewPost.fulfilled, (state, action: PayloadAction<IPost>) => {
        state.posts.unshift(action.payload);
      })
      .addCase(updatePost.fulfilled, (state, action: PayloadAction<IPost>) => {
        const index = state.posts.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) state.posts[index] = action.payload;
        state.currentPost = action.payload;
        state.detailStatus = "succeeded";
        state.detailError = null;
      })
      .addCase(deletePost.fulfilled, (state, action: PayloadAction<string>) => {
        state.posts = state.posts.filter((p) => p.id !== action.payload);
        if (state.currentPost?.id === action.payload) {
          state.currentPost = null;
          state.detailStatus = "idle";
        }
      });
  },
});

export default postsSlice.reducer;
