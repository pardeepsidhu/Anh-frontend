import { Component, effect, signal, WritableSignal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DecimalPipe, NgClass, NgFor, NgIf, NumberSymbol } from '@angular/common';
import { VideoUploadComponent } from '../video/video';
import { ApiService } from '../utils/fetch.api';
import { VideosResponseType, VideoType } from './video.interface';

@Component({
  selector: 'app-contentuploaded',
  imports: [MatIconModule, NgIf, NgFor, VideoUploadComponent,DecimalPipe,NgClass],
  templateUrl: './contentuploaded.html',
  styleUrls: ['./contentuploaded.css'],
})
export class Contentuploaded {
  videos: WritableSignal<VideoType[]> = signal([]);
  showConfirm = signal(false); 
  isDeleteLoading=false
  refresh = signal(false); 
  tabs = [
    { name: 'Video', icon: 'video_call' },
    { name: 'Audio', icon: 'music_note_2' },
    { name: 'Images', icon: 'image' },
  ];
  currentTab='Video'
  totalVideos:number=0
  selectedIds=signal<string[]>([])
  isUploadModuleOpen: WritableSignal<boolean> = signal(false);
  initialLoading: WritableSignal<boolean> = signal(true);
  toast:WritableSignal<{message?:string,type?:'success' | 'error' | undefined}>=signal({})
  deleteIds:string[]=[]
  // Pagination & filtering
  totalPages = 1;
  currentPage = 1;
  limit = 5;

  // Filters
  searchTerm = '';
  selectedTag = '';
  visibleStatus: '' | 'true' | 'false' = '';
  startDate: string | null  = null;
  endDate: string | null = null;

  constructor(private apiService: ApiService) {
    this.fetchVideos();
    // console.log("selected ids",this.selectedIds())
    effect(()=>{
      if(this.refresh()){
        this.fetchVideos()
        this.refresh.set(false)
      }
       if(this.toast().message){
      setTimeout(()=>{
        this.toast.set({})
      },2000)
    }
    })
  }

  get pages(): (number | string)[] {
    const pages: (number | string)[] = [];
    if (this.totalPages <= 7) {
      for (let i = 1; i <= this.totalPages; i++) pages.push(i);
    } else {
      if (this.currentPage <= 4) {
        pages.push(1, 2, 3, 4, 5, '...', this.totalPages);
      } else if (this.currentPage >= this.totalPages - 3) {
        pages.push(1, '...', this.totalPages - 4, this.totalPages - 3, this.totalPages - 2, this.totalPages - 1, this.totalPages);
      } else {
        pages.push(1, '...', this.currentPage - 1, this.currentPage, this.currentPage + 1, '...', this.totalPages);
      }
    }
    return pages;
  }

  async fetchVideos() {
    try {
      this.selectedIds.set([])
      this.initialLoading.set(true)
      const queryParams: Record<string, string> = {
        page: this.currentPage.toString(),
        limit: this.limit.toString(),
      };
      if (this.searchTerm) queryParams['search'] = this.searchTerm;
      if (this.selectedTag) queryParams['tag'] = this.selectedTag;
      if (this.visibleStatus) queryParams['visible'] = this.visibleStatus;
      if (this.startDate) queryParams['startDate'] = this.startDate;
      if (this.endDate) queryParams['endDate'] = this.endDate;

      const queryString = new URLSearchParams(queryParams).toString();
      const response:VideosResponseType = await this.apiService.request(`video/my?${queryString}`);
      console.log(response)
      this.videos.set(response.videos);
      this.totalPages = response.totalPages;
      this.currentPage = response.currentPage;
      this.totalVideos=response.total
    } catch (err) {
      console.error('Failed to fetch videos:', err);
      this.videos.set([]);
    }
    finally{
      this.initialLoading.set(false)
    }
  }

  goToPage(page: number | string) {
    if (typeof page === 'number' && page !== this.currentPage) {
      this.currentPage = page;
      this.fetchVideos();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.fetchVideos();
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.fetchVideos();
    }
  }

    showToast(message:string,type:'success' | 'error'){
    this.toast.set({message,type})
  }

  onSearchChange(term: string) {
    this.searchTerm = term;
    this.currentPage = 1;
    this.fetchVideos();
  }

  onTagChange(tag: string) {
    this.selectedTag = tag;
    this.currentPage = 1;
    this.fetchVideos();
  }

  onVisibleChange(status: '' | 'true' | 'false') {
    this.visibleStatus = status;
    this.currentPage = 1;
    this.fetchVideos();
  }

  onDatechange(start: string | null, end: string | null) {
    this.startDate = start;
    this.endDate = end;
    this.currentPage = 1;
    this.fetchVideos();
  }


  formatDate(uploadedDate: { _seconds: number; _nanoseconds: number }): string {
  const date = new Date(uploadedDate._seconds * 1000 + uploadedDate._nanoseconds / 1_000_000);

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
  const year = date.getFullYear();

  return `${day}-${month}-${year}`; // e.g., 15-02-2026
}




  openConfirm() {
    this.showConfirm.set(true);
  }

  cancelDelete() {
    this.showConfirm.set(false);
    this.deleteIds=[]
  }

  deleteMuitple(){
    console.log("djhfjd",this.selectedIds())
    if(!this.selectedIds().length){
      this.showToast("please select videos","error")
    }
    else{
      this.deleteIds=this.selectedIds()
      this.showConfirm.set(true)
    }
    
  }
  async delete(){
      try {
        await this.apiService.request('video/delete',"DELETE",{body:{"videoIds":this.deleteIds}})
        this.showToast("deleted successfuly","success")
        this.selectedIds.set([])
        this.fetchVideos()
      } catch (error:any) {
        this.showToast(error.message,"error")
      }
      finally{
         this.showConfirm.set(false)
      }
  }

  deleteOneClicked(id:string){
    this.deleteIds=[id]
    this.showConfirm.set(true)
  }

   toggleSelection(id: string) {
    if (this.selectedIds().includes(id)) {
      this.selectedIds.set(this.selectedIds().filter(v => v !== id));
    } else {
      this.selectedIds.set([...this.selectedIds(), id]);
    }
  }

  toggleSelectAll(){
    if(this.selectedIds().length ==this.videos().length){
      this.selectedIds.set([])
    }
    else{
      let ids = this.videos().map(v=>v.id)
      this.selectedIds.set(ids)
    }
  }

  tagChanged(event:Event){
    this.selectedTag=(event.target as HTMLSelectElement).value
    this.fetchVideos()
  }





onTimeChange(event: Event) {
  const value = (event.target as HTMLSelectElement).value;
  const now = new Date();

  let start: Date | null = null;
  let end: Date | null = null;

  switch (value) {
    case 'today':
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate()); // start of today
      end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59); // end of today
      break;

    case 'lastWeek':
      start = new Date();
      start.setDate(now.getDate() - 7); // 7 days ago
      end = now;
      break;

    case 'lastMonth':
      start = new Date(now.getFullYear(), now.getMonth() - 1, 1); // first day of last month
      end = now;
      break;

    case 'lastYear':
      start = new Date(now.getFullYear() - 1, 0, 1); // Jan 1 of last year
      end = now;
      break;

    default:
      start = null;
      end = null;
      break;
  }

  // Convert to ISO strings for API
  this.startDate = start ? start.toISOString() : null;
  this.endDate = end ? end.toISOString() : null;

  console.log('Start Date:', this.startDate);
  console.log('End Date:', this.endDate);

  this.fetchVideos(); // API call will use string dates
}

onDateChange(selectedDate: string) {
  if (!selectedDate) {
    this.startDate = null;
    this.endDate = null;
    return;
  }

  const date = new Date(selectedDate);

  // Start of selected day (00:00:00)
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0);

  // End of selected day (23:59:59)
  const end = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59);

  this.startDate = start.toISOString();
  this.endDate = end.toISOString();

  console.log('Selected Date:', selectedDate);
  console.log('Start Date:', this.startDate);
  console.log('End Date:', this.endDate);

  this.fetchVideos(); 
}


changeVisibleStatus(event:Event){
  const status = (event.target as HTMLSelectElement).value
  this.visibleStatus=status  as ('' | 'true' | 'false')
  this.fetchVideos()
}
 isDownloading=false

downloadSelectedVideos() {
  if (!this.selectedIds()?.length) {
    this.showToast("please select videos","error")
  }

  this.isDownloading = true;

  for (const i of this.selectedIds()) {
    const video:VideoType = this.videos().find(v=>v.id=i)!
    const link = document.createElement('a');
    link.href = video.videoUrl;
    link.download = video.video_title; 
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  this.isDownloading = false;
}


}
