import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonIcon,
} from '@ionic/angular';
import {
  arrowForwardOutline,
  bookOutline,
  chatbubblesOutline,
  checkmarkCircleOutline,
  compassOutline,
  hardwareChipOutline,
  lockClosedOutline,
  rocketOutline,
  sparklesOutline,
  trophyOutline,
} from 'ionicons/icons';
import { Isla } from '../../models/isla.model';

@Component({
  selector: 'app-tarjeta-isla',
  templateUrl: './tarjeta-isla.component.html',
  styleUrls: ['./tarjeta-isla.component.scss'],
  imports: [
    IonBadge,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonIcon,
  ],
})
export class TarjetaIslaComponent {
  readonly lockClosedOutline = lockClosedOutline;
  readonly checkmarkCircleOutline = checkmarkCircleOutline;
  readonly arrowForwardOutline = arrowForwardOutline;

  private readonly mapaIconos: Record<string, string> = {
    'compass-outline': compassOutline,
    'chatbubbles-outline': chatbubblesOutline,
    'rocket-outline': rocketOutline,
    'hardware-chip-outline': hardwareChipOutline,
    'book-outline': bookOutline,
    'trophy-outline': trophyOutline,
  };

  @Input({ required: true }) isla!: Isla;
  @Input() desbloqueada = false;
  @Input() aprobada = false;
  @Input() mejorNota: number | null = null;
  @Input() alineacion: 'izquierda' | 'derecha' = 'izquierda';

  @Output() abrir = new EventEmitter<Isla>();

  obtenerIcono(): string {
    return this.mapaIconos[this.isla.icono] ?? sparklesOutline;
  }

  entrar(): void {
    if (this.desbloqueada) {
      this.abrir.emit(this.isla);
    }
  }
}
