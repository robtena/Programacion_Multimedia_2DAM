import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButton, 
  IonInput, 
  IonItem, 
  IonLabel,
  ToastController,
  LoadingController,
  NavController
} from '@ionic/angular/standalone';

import { Auth, createUserWithEmailAndPassword } from '@angular/fire/auth';
import { User } from '../models/user.model';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    IonInput,
    IonItem,
    IonLabel
  ]
})
export class RegisterPage {

  user: User = {
    email: '',
    password: ''
  };

  constructor(
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController,
    private auth: Auth,
    private navCtrl: NavController
  ) {}

  async register() {
    if (!this.formValidation()) return;

    const loader = await this.loadingCtrl.create({
      message: 'Espere, por favor...'
    });
    await loader.present();

    try {
      const userCredential = await createUserWithEmailAndPassword(
        this.auth,
        this.user.email,
        this.user.password
      );
      console.log('Usuario creado:', userCredential);
      await this.showToast('Registro exitoso');
      this.navCtrl.navigateRoot('home');
    } catch (error: any) {
      console.error(error);
      this.showToast(error.message || 'Error al registrarse');
    } finally {
      await loader.dismiss();
    }
  }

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
      duration: 4000,
      position: 'bottom',
      color: 'dark'
    });
    await toast.present();
  }

}
