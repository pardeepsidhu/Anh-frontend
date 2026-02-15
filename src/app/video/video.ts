import { Component, Input, OnInit, WritableSignal, signal, effect } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NgIf, NgClass, NgFor } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../utils/fetch.api';
import { ProfileType } from '../app';

@Component({
  selector: 'app-video-upload',
  templateUrl: './video.html',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, NgClass, MatIconModule]
})
export class VideoUploadComponent implements OnInit {
  @Input() isAuthenticated!: WritableSignal<boolean>;
  @Input() profile!: WritableSignal<ProfileType>;
  @Input() refresh = signal(false); 

  uploadForm!: FormGroup;
  selectedFile: File | null = null;
  previewVideo = signal<string | null>(null);
  @Input() isUploadModuleOpen:WritableSignal<boolean>=signal(false)
  isLoading = signal<boolean>(false);

  toast = signal<{ message?: string; type?: 'success' | 'error' }>({});

  constructor(private fb: FormBuilder, private apiService: ApiService) {
    effect(() => {
      if (this.toast().message) {
        setTimeout(() => this.toast.set({}), 2000);
      }
    });
  }

  ngOnInit(): void {
    this.uploadForm = this.fb.group({
      video_title: ['', [Validators.required, Validators.minLength(3)]],
      tags: [''],
      visible: [true],
    });
  }

  get f() {
    return this.uploadForm.controls;
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedFile = input.files[0];

      // ✅ Preview only if video is short or supported
      const fileURL = URL.createObjectURL(this.selectedFile);
      this.previewVideo.set(fileURL);
    }
  }

  close() {
    this.isUploadModuleOpen.set(false)
  }

  showToast(message: string, type: 'success' | 'error') {
    this.toast.set({ message, type });
  }

  async onSubmit() {
    if (!this.uploadForm.valid || !this.selectedFile) {
      this.showToast('Please fill all fields and select a video.', 'error');
      return;
    }

    try {
      this.isLoading.set(true);

      const formData = new FormData();
      formData.append('video_title', this.f['video_title'].value);
      formData.append('tags', this.f['tags'].value);
      formData.append('visible', this.f['visible'].value);
      formData.append('video', this.selectedFile);

      const result = await this.apiService.request('video/upload', 'POST', { body: formData });

      this.showToast('Video uploaded successfully!', 'success');
      console.log('Uploaded Video:', result);

      // Reset form
      this.uploadForm.reset({ visible: true });
      this.previewVideo.set(null);
      this.selectedFile = null;
      this.isUploadModuleOpen.set(false)
      this.refresh.set(true)
    } catch (error: any) {
      this.showToast(error?.message || 'Video upload failed', 'error');
      console.error(error);
    } finally {
      this.isLoading.set(false);
    }
  }
}
