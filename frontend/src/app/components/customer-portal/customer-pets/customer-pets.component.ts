import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CustomerPortalService, Pet } from '../../../services/customer-portal.service';

@Component({
    selector: 'app-customer-pets',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './customer-pets.component.html',
    styleUrls: ['./customer-pets.component.css'],
})
export class CustomerPetsComponent implements OnInit {
    pets: Pet[] = [];
    isLoading = false;
    failed = false;

    constructor(private customerService: CustomerPortalService) { }

    ngOnInit(): void {
        this.loadPets();
    }

    loadPets(): void {
        this.failed = false;
        this.isLoading = true;
        this.customerService.getPets().subscribe({
            next: (data) => {
                this.pets = data;
                this.isLoading = false;
            },
            error: (err) => {
                this.failed = true;
                this.isLoading = false;
            },
        });
    }

    getAge(dateString?: Date): string {
        if (!dateString) return 'Không rõ';
        const birthDate = new Date(dateString);
        const diff = Date.now() - birthDate.getTime();
        const ageDate = new Date(diff);
        return Math.abs(ageDate.getUTCFullYear() - 1970) + ' tuổi';
    }
}
