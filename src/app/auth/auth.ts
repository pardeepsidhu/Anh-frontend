import { NgClass, NgIf } from '@angular/common';
import { Component, effect, Input, input, OnInit, output, Signal, signal, WritableSignal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../utils/fetch.api';
import { ToastrService } from 'ngx-toastr';
import { ProfileType } from '../app';
import { Router } from '@angular/router';

@Component({
  selector: 'app-auth-modal',
  templateUrl: './auth.html',
  imports:[MatIconModule,ReactiveFormsModule,NgIf,NgClass]
})
export class AuthModalComponent implements OnInit {
  isOpen = true;
  isLogin = true;
  authForm!: FormGroup;
  toast:WritableSignal<{message?:string,type?:'success' | 'error' | undefined}>=signal({})
  selectedFile: File | null = null;
  previewImage = signal<string | ArrayBuffer | null>(null);
  error=''
  @Input() isAuthenticated: WritableSignal<boolean>=signal(false)
  @Input() profile!:WritableSignal<ProfileType>;
  isLoading = signal<boolean>(false)


  constructor(private fb: FormBuilder,private aipService:ApiService,private router:Router) {
    effect(()=>{
       if(this.toast().message){
      setTimeout(()=>{
        this.toast.set({})
      },2000)
    }
    })
   
  }

  showToast(message:string,type:'success' | 'error'){
    this.toast.set({message,type})
  }

  ngOnInit() {
    this.initForm();
  }

  initForm() {
    this.authForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required,
        Validators.minLength(6),
      ]],
      confirmPassword: ['']
    }, { validators: this.passwordMatchValidator });
  }

  // Custom validator to match password & confirmPassword
  passwordMatchValidator(group: AbstractControl) {
    const password = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return password === confirm ? null : { passwordMismatch: true };
  }

  toggleMode() {
    this.isLogin = !this.isLogin;
    this.error = '';
    this.authForm.reset();
    this.previewImage.set(null);
  }

  close() {
    this.isOpen = false;
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedFile = input.files[0];
      const reader = new FileReader();
      reader.onload = e => this.previewImage.set((e.target as FileReader).result)
      reader.readAsDataURL(this.selectedFile);
    }
  }

 async onSubmit() {
  const { name, email, password } = this.authForm.value;

  if (this.isLogin) {
    try {
      this.isLoading.set(true);
      const result = await this.aipService.request('auth/signin', 'POST', { body: { email, password } });
      const token = (result as any).token || '';
      localStorage.setItem('user', JSON.stringify({ token }));
      await this.getUser();
      this.isAuthenticated.set(true);
      this.showToast('Login successful', 'success');
      this.router.navigate(['/video'])
    } catch (error: any) {
      this.showToast(error?.message || 'Login failed', 'error');
    } finally {
      this.isLoading.set(false);
    }
  } else {
    try {
      this.isLoading.set(true);

      // 🧩 Use FormData for signup (with image)
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('password', password);
      if (this.selectedFile) {
        formData.append('image', this.selectedFile);
      }

      const result = await this.aipService.request('auth/signup', 'POST', { body: formData });

      console.log(result);
      this.isLogin = true;
      this.showToast('Registered successfully, please sign in', 'success');
    } catch (error: any) {
      this.showToast(error?.message || 'Signup failed', 'error');
      console.error(error);
    } finally {
      this.isLoading.set(false);
    }
  }
}


  get f() {
    return this.authForm.controls;
  }

 get isFormValid(): boolean {
  if (!this.authForm) return false;

  if (this.isLogin) {

    return this.f['email'].valid && this.f['password'].valid;
  } else {
    return (
      this.f['name'].valid &&
      this.f['email'].valid &&     
      this.f['password'].valid &&
      this.f['confirmPassword'].valid &&
      !this.authForm.errors?.['passwordMismatch']
    );
  }
}

 async getUser(){
    try {
      const profile:ProfileType = await this.aipService.request('auth/me',"GET")
      this.profile.set(profile)
      this.isAuthenticated.set(true)
    } catch (error) {
      localStorage.clear()
      this.isAuthenticated.set(false)
      console.log(error)
    }
  }

}
