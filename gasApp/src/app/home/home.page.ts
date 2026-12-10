import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonFabButton,
  IonFab,
  IonIcon,
  IonList,
  IonItemSliding,
  IonItem,
  IonLabel,
  IonItemOptions,
  IonItemOption,
  ToastController,
  LoadingController,
  NavController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, pencilOutline, trashOutline } from 'ionicons/icons';
import {
  Firestore,
  collection,
  collectionData,
  deleteDoc,
  doc,
} from '@angular/fire/firestore';
import { Post } from '../models/post.model';
import { Observable, Subscription } from 'rxjs';

addIcons({
  'add-outline': addOutline,
  'pencil-outline': pencilOutline,
  'trash-outline': trashOutline,
});

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    CommonModule, // ✅ necesario para *ngFor, *ngIf
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonFabButton,
    IonFab,
    IonIcon,
    IonList,
    IonItemSliding,
    IonItem,
    IonLabel,
    IonItemOptions,
    IonItemOption,
  ],
})
export class HomePage implements OnDestroy {
  posts: Post[] = [];
  private postsSub?: Subscription;

  constructor(
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController,
    private navCtrl: NavController,
    private firestore: Firestore
  ) {}

  // 🔹 Se ejecuta cada vez que entras a la página
  ionViewWillEnter() {
    this.getPosts();
  }

  // 🔹 Limpia la suscripción al salir
  ionViewWillLeave() {
    this.postsSub?.unsubscribe();
  }

  ngOnDestroy() {
    this.postsSub?.unsubscribe();
  }

  // 🔹 Obtener posts desde Firestore
  async getPosts() {
    const loader = await this.loadingCtrl.create({
      message: 'Espere un momento, por favor...',
    });
    await loader.present();

    try {
      const postsRef = collection(this.firestore, 'posts');
      const posts$ = collectionData(postsRef, { idField: 'id' }) as Observable<Post[]>;

      this.postsSub = posts$.subscribe({
        next: (data) => {
          this.posts = data;
          loader.dismiss();
        },
        error: (err) => {
          console.error('Error al obtener posts:', err);
          loader.dismiss();
          this.showToast('Error al obtener los posts');
        },
      });
    } catch (error) {
      console.error('Error general:', error);
      loader.dismiss();
      this.showToast('Error al cargar los posts');
    }
  }

  // 🔹 Eliminar un post
  async deletePost(post: Post) {
    const loader = await this.loadingCtrl.create({
      message: 'Eliminando post...',
    });
    await loader.present();

    try {
      if (!post.id) throw new Error('El post no tiene un ID válido.');

      const postRef = doc(this.firestore, `posts/${post.id}`);
      await deleteDoc(postRef);

      this.showToast(`Post "${post.title}" eliminado correctamente`);
    } catch (error) {
      console.error('Error al eliminar el post:', error);
      this.showToast('Error al eliminar el post');
    } finally {
      loader.dismiss();
    }
  }

  // 🔹 Navegar a agregar un nuevo post
  goToAdd() {
    this.navCtrl.navigateForward('/add-post');
  }

  // 🔹 Navegar a editar un post
  goToEdit(post: Post) {
    if (!post.id) return;
    this.navCtrl.navigateForward(`/edit-post/${post.id}`);
  }

  // 🔹 Mostrar mensajes toast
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
