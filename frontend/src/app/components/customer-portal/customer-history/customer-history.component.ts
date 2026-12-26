import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ModalFocusDirective } from '../../modal-focus.directive';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomerPortalService, Order, Pet, PetHistory } from '../../../services/customer-portal.service';

@Component({
    selector: 'app-customer-history',
    standalone: true,
    imports: [ModalFocusDirective, CommonModule],
    templateUrl: './customer-history.component.html',
    styleUrls: ['./customer-history.component.css'],
})
export class CustomerHistoryComponent implements OnInit {
    activeTab: 'orders' | 'pets' = 'orders';
    orders: Order[] = [];
    pets: Pet[] = [];
    selectedPet: Pet | null = null;
    petHistory: PetHistory | null = null;
    isLoading = false;
    failed = false;

    loadingPets = false;
    petsFailed = false;
    historyFailed = false;
    private historyRequest?: Subscription;

    constructor(private customerService: CustomerPortalService, private route: ActivatedRoute, private router: Router) { }

    ngOnDestroy(): void { this.historyRequest?.unsubscribe(); }

    ngOnInit(): void {
        if (this.route.snapshot.queryParamMap.has('petId')) this.activeTab = 'pets';
        this.loadOrders();
        this.loadPets();
    }

    loadOrders(): void {
        this.failed = false;
        this.isLoading = true;
        this.customerService.getOrders().subscribe({
            next: (data) => {
                this.orders = data;
                this.isLoading = false;
            },
            error: (err) => {
                this.failed = true;
                console.error('Error loading orders:', err);
                this.isLoading = false;
            },
        });
    }

    loadPets(): void {
        this.loadingPets = true;
        this.petsFailed = false;
        this.customerService.getPets().subscribe({
            next: (pets) => {
                this.pets = pets;
                this.loadingPets = false;
                const id = this.route.snapshot.queryParamMap.get('petId');
                const selected = pets.find(pet => String(pet.maThuCung) === id);
                if (selected && this.activeTab === 'pets') this.viewPetHistory(selected);
            },
            error: () => {
                this.loadingPets = false;
                this.petsFailed = true;
            },
        });
    }

    viewPetHistory(pet: Pet): void {
        this.selectedPet = pet;
        this.historyRequest?.unsubscribe();
        this.historyFailed = false;
        this.petHistory = null;
        this.historyRequest = this.customerService.getPetHistory(pet.maThuCung).subscribe({
            next: (history) => {
                this.petHistory = history;
            },
            error: (err) => {
                this.historyFailed = true;
                this.petHistory = null;
            },
        });
    }

    closePetHistory(): void {
        this.historyRequest?.unsubscribe();
        this.selectedPet = null;
        if (this.route.snapshot.queryParamMap.has('petId')) {
            this.router.navigate([], { relativeTo: this.route, queryParams: { petId: null }, queryParamsHandling: 'merge', replaceUrl: true });
        }
        this.petHistory = null;
    }

    formatDate(date: Date | string): string {
        return new Date(date).toLocaleDateString('vi-VN');
    }

    formatPrice(price: number): string {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
    }
}
