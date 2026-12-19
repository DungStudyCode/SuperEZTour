import type { Category } from '../model';

export interface MediaAsset {
  id: string;
  filename: string;
  mime?: string;
  width: number;
  height: number;
  bytes: number;
  createdAt?: string;
  altVi?:string|null;altKo?:string|null;author?:string|null;license?:string|null;source?:string|null;
  destination?:string|null;category?:string|null;tags?:string|null;revision?:number;removedAt?:string|null;
}

export interface MediaImageItem {
  id: string;
  url: string;
  altKo: string;
  altVi: string;
  captionKo?: string | null;
  captionVi?: string | null;
  assetId?: string | null;
  filename?: string | null;
  mime?: string | null;
  bytes?: number | null;
  width?: number | null;
  height?: number | null;
  /** Set when replacing an image in-place on this product without mutating shared media_assets */
  replaceAssetId?: string;
  /** True when newly queued from upload/library and not yet persisted to product_media */
  isPendingAttach?: boolean;
}

export interface MediaVideoItem {
  id: string;
  url: string;
  altKo: string;
  altVi: string;
  assetId?: string | null;
  filename?: string | null;
  mime?: string | null;
  bytes?: number | null;
  durationSeconds?: number | null;
  /** True when newly queued and not yet persisted to product_media */
  isPendingAdd?: boolean;
}

export interface VideoInputFields {
  url?: string;
  assetId?: string;
  titleVi: string;
  titleKo: string;
  filename?: string;
  mime?: string;
}

export interface UploadQueueEntry {
  key: string;
  file: File;
  kind: 'image' | 'video';
  status: 'pending' | 'uploading' | 'done' | 'duplicate' | 'failed' | 'canceled';
  progress: number;
  errorCode?: string;
  asset?: MediaAsset;
}

export interface CategoryMediaConfig {
  category: Category;
  labelVi: string;
  labelKo: string;
  coverScopeVi: string;
  coverScopeKo: string;
  maxImages: number;
  maxVideos: number;
  supportsVideo: boolean;
  editorIntegrated: boolean;
  childMediaNoteVi?: string;
  childMediaNoteKo?: string;
}

export interface ProductMediaManagerProps {
  productId?: string;
  category: Category;
  gallery: MediaImageItem[];
  videos: MediaVideoItem[];
  coverUrl?: string | null;
  coverRequired?: boolean;
  coverMediaId?: string;
  coverAssetId?: string;
  locked: boolean;
  onGalleryChange: (next: MediaImageItem[]) => void;
  onVideosChange: (next: MediaVideoItem[]) => void;
  onSelectCover: (choice: { mediaId?: string; assetId?: string; url: string } | null) => void;
  onAttachAssets: (assets: MediaAsset[]) => void;
  onUploadingChange: (uploading:boolean) => void;
  onAddVideo: (video: VideoInputFields) => void;
}
