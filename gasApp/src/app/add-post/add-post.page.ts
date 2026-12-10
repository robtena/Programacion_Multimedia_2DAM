import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonItem, 
  IonLabel, 
  IonButton, 
  IonInput,  
  ToastController,
  LoadingController, 
  NavController 
} from '@ionic/angular/standalone';

import { Firestore, collection, addDoc } from '@angular/fire/firestore';
import { Post } from '../models/post.model';

@Component({
  selector: 'app-add-post',
  templateUrl: './add-post.page.html',
  styleUrls: ['./add-post.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    CommonModule, 
    FormsModule, 
    IonItem, 
    IonLabel, 
    IonButton, 
    IonInput
  ]
})
export class AddPostPage implements OnInit {

  post: Post = { title: '', details: '' };

  constructor(
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController,
    private navCtrl: NavController,
    private firestore: Firestore
  ) {}

  ngOnInit() {}

  async createPost() {
    if (this.formValidation()) {

      const loader = await this.loadingCtrl.create({
        message: 'Espere, por favor...'
      });
      await loader.present();

      try {
        // ✔️ CORRECTO: Firestore Modular
        const postsRef = collection(this.firestore, 'posts');
        await addDoc(postsRef, this.post);

        this.showToast('Post creado correctamente');

        this.navCtrl.navigateRoot('home');

      } catch (error: any) {
        console.error(error);
        this.showToast(error.message || 'Error al crear el post');
      }

      loader.dismiss();
    }
  }

  formValidation(): boolean {
    if (!this.post.title) {
      this.showToast('Ingrese un título');
      return false;
    }
    if (!this.post.details) {
      this.showToast('Ingrese una descripción');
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
