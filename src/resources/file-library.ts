import type { HttpClient } from '../http';
import type { FileLibrary, FileLibraryFile, PaginatedResponse, WhereFilter } from '../types';

export class FileLibraryResource {
  constructor(private readonly http: HttpClient) {}

  // ─── Libraries ────────────────────────────────────────────────────────────

  async findMany(params?: {
    where?: WhereFilter<FileLibrary>;
    limit?: number;
    offset?: number;
    page?: number;
  }): Promise<PaginatedResponse<FileLibrary> | FileLibrary[]> {
    return this.http.get<PaginatedResponse<FileLibrary> | FileLibrary[]>(
      '/file-library/many',
      params as Record<string, unknown>,
    );
  }

  async findOne(params?: { where?: WhereFilter<FileLibrary> }): Promise<FileLibrary> {
    return this.http.get<FileLibrary>('/file-library/one', params as Record<string, unknown>);
  }

  async create(data: {
    name: string;
    description?: string;
    storage_config: Record<string, unknown>;
    is_public: boolean;
    meta?: Record<string, unknown>;
  }): Promise<FileLibrary> {
    return this.http.post<FileLibrary>('/file-library/one', data);
  }

  async update(
    params: { where?: WhereFilter<FileLibrary> },
    data: Partial<Omit<FileLibrary, 'id' | 'created_at' | 'updated_at'>>,
  ): Promise<FileLibrary> {
    return this.http.patch<FileLibrary>('/file-library/one', data, params as Record<string, unknown>);
  }

  async delete(params?: { where?: WhereFilter<FileLibrary> }): Promise<FileLibrary> {
    return this.http.delete<FileLibrary>('/file-library/one', params as Record<string, unknown>);
  }

  // ─── Files ────────────────────────────────────────────────────────────────

  /** Upload one or more files to a named library. */
  async upload(libraryName: string, files: File | File[] | FileList): Promise<Record<string, unknown>> {
    const formData = new FormData();
    const fileArray = files instanceof FileList
      ? Array.from(files)
      : Array.isArray(files) ? files : [files];
    fileArray.forEach((f) => formData.append('files', f));
    return this.http.postFormData<Record<string, unknown>>(`/file-library/${libraryName}/upload`, formData);
  }

  async findFiles(
    libraryName: string,
    params?: {
      where?: WhereFilter<FileLibraryFile>;
      limit?: number;
      offset?: number;
      page?: number;
    },
  ): Promise<PaginatedResponse<FileLibraryFile> | FileLibraryFile[]> {
    return this.http.get<PaginatedResponse<FileLibraryFile> | FileLibraryFile[]>(
      `/file-library/${libraryName}/files/many`,
      params as Record<string, unknown>,
    );
  }

  async findFile(
    libraryName: string,
    params?: { where?: WhereFilter<FileLibraryFile> },
  ): Promise<FileLibraryFile> {
    return this.http.get<FileLibraryFile>(
      `/file-library/${libraryName}/files/one`,
      params as Record<string, unknown>,
    );
  }

  async updateFile(
    libraryName: string,
    params: { where?: WhereFilter<FileLibraryFile> },
    data: Partial<Omit<FileLibraryFile, 'id' | 'created_at' | 'updated_at'>>,
  ): Promise<FileLibraryFile> {
    return this.http.patch<FileLibraryFile>(
      `/file-library/${libraryName}/files/one`,
      data,
      params as Record<string, unknown>,
    );
  }

  async deleteFile(
    libraryName: string,
    params?: { where?: WhereFilter<FileLibraryFile> },
  ): Promise<FileLibraryFile> {
    return this.http.delete<FileLibraryFile>(
      `/file-library/${libraryName}/files/one`,
      params as Record<string, unknown>,
    );
  }
}
