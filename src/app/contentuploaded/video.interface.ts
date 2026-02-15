
export interface UploadedDate {
  _seconds: number;
  _nanoseconds: number;
}

export interface VideoType {
  id: string;
  video_title: string;
  tags: string[];
  size: number;
  visible: boolean;
  uploaded_date: UploadedDate;
  converted: boolean;
  user: string;
  videoUrl: string;
}


export interface VideosResponseType {
  msg: string;
  totalPages: number;
  currentPage: number;
  videos: VideoType[];
  total: number;
}
