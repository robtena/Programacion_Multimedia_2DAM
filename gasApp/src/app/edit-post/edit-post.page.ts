import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonInput,
  IonTextarea,
  IonButton,
} from '@ionic/angular/standalone';
import { ActivatedRoute } from '@angular/router';
import { Firestore, doc, getDoc, updateDoc } from '@angular/fire/firestore';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NavController, ToastController, LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-edit-post',
  templateUrl: './edit-post.page.html',
  styleUrls: ['./edit-post.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,  // ✅ Necesario para formControlName
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonBackButton,
    IonInput,
    IonTextarea,
    IonButton,
  ],
})
export class EditPostPage implements OnInit {
  form!: FormGroup;
  postId!: string;

  constructor(
    private route: ActivatedRoute,
    private firestore: Firestore,
    private fb: FormBuilder,
    private navCtrl: NavController,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController
  ) {}

  async ngOnInit() {
    this.postId = this.route.snapshot.paramMap.get('id')!;
    this.form = this.fb.group({
      title: ['', Validators.required],
      details: ['', Validators.required],
    });

    await this.loadPost();
  }

  async loadPost() {
    const loader = await this.loadingCtrl.create({ message: 'Cargando post...' });
    await loader.present();

    try {
      const docRef = doc(this.firestore, `posts/${this.postId}`);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data() as any;
        this.form.patchValue({
          title: data.title,
          details: data.details,
        });
      } else {
        this.showToast('El post no existe.');
        this.navCtrl.navigateBack('/home');
      }
    } catch (error) {
      console.error('Error al cargar post:', error);
      this.showToast('Error al cargar el post');
    } finally {
      loader.dismiss();
    }
  }

  async updatePost() {
    if (this.form.invalid) return;

    const loader = await this.loadingCtrl.create({ message: 'Actualizando post...' });
    await loader.present();

    try {
      const postRef = doc(this.firestore, `posts/${this.postId}`);
      await updateDoc(postRef, this.form.value);
      this.showToast('Post actualizado correctamente');
      this.navCtrl.navigateBack('/home');
    } catch (error) {
      console.error('Error al actualizar el post:', error);
      this.showToast('Error al actualizar el post');
    } finally {
      loader.dismiss();
    }
  }

  private async showToast(message: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      position: 'bottom',
      color: 'dark',
    });
    await toast.present();
  }


}
