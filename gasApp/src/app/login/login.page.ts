import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonLabel,
  IonItem,
  IonInput,
  IonButton,
  ToastController,
  LoadingController,
  NavController,
} from '@ionic/angular/standalone';
import { User } from '../models/user.model';
import { Auth, signInWithEmailAndPassword } from '@angular/fire/auth';
import { Router } from '@angular/router';


@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    IonLabel,
    IonItem,
    IonInput,
    IonButton,
  ],
})
export class LoginPage implements OnInit {
  user: User = {
    email: '',
    password: '',
  };

  constructor(
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController,
    private auth: Auth,
    private navCtrl: NavController,
    private router: Router,
  ) {}

  ngOnInit() {}

  async login(user: User) {
   
    if (!this.formValidation()) return;

    const loader = await this.loadingCtrl.create({
      message: 'Espere, por favor...',
    });
    await loader.present();

    try {
      const userCredential = await signInWithEmailAndPassword(
        this.auth,
        this.user.email,
        this.user.password
      );
      console.log('Usuario logado:', userCredential);
      this.router.navigate(['/home']);
    } catch (error: any) {
      console.error(error);
      this.showToast(error.message || 'Error al iniciar sesión');
    } finally {
      await loader.dismiss();
    }
  }

  // ✅ Corregido: esta función devolvía la lógica invertida
  formValidation(): boolean {
    if (!this.user.email) {
      this.showToast('Ingrese un email');
      return false;
    }
    if (!this.user.password) {
      this.showToast('Ingrese una contraseña');
      return false;
    }
    return true;
  }

  async showToast(message: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      position: 'bottom',
      color: 'dark',
    });
    await toast.present();
  }

  redirectRegister(){
    this.router.navigate(['/register']);
  }
}
