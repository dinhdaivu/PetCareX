import { Subscription } from 'rxjs';
import { ModalFocusDirective } from '../../modal-focus.directive';
import { calendarDate } from '../../../utils/calendar-date';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomerPortalService, Doctor, DoctorSchedule } from '../../../services/customer-portal.service';

@Component({
    selector: 'app-customer-doctors',
    standalone: true,
    imports: [ModalFocusDirective, CommonModule, FormsModule],
    templateUrl: './customer-doctors.component.html',
    styleUrls: ['./customer-doctors.component.css'],
})
export class CustomerDoctorsComponent implements OnInit {
    doctors: Doctor[] = [];
    selectedDoctor: Doctor | null = null;
    schedules: DoctorSchedule[] = [];
    isLoading = false;
    failed = false;
    selectedDate = '';
    loadingSchedule = false;
    scheduleFailed = false;
    private scheduleRequest?: Subscription;

    ngOnDestroy(): void { this.scheduleRequest?.unsubscribe(); }


    constructor(private customerService: CustomerPortalService) { }

    ngOnInit(): void {
        this.loadDoctors();
        this.selectedDate = calendarDate(new Date());
    }

    loadDoctors(): void {
        this.failed = false;
        this.isLoading = true;
        this.customerService.getDoctors().subscribe({
            next: (docs) => {
                this.doctors = docs;
                this.isLoading = false;
            },
            error: (err) => {
                this.failed = true;
                console.error('Error loading doctors:', err);
                this.isLoading = false;
            },
        });
    }

    selectDoctor(doc: Doctor): void {
        this.selectedDoctor = doc;
        this.loadSchedule();
    }

    loadSchedule(): void {
        if (!this.selectedDoctor) return;

        this.scheduleRequest?.unsubscribe();
        this.schedules = [];
        this.loadingSchedule = true;
        this.scheduleFailed = false;
        this.scheduleRequest = this.customerService.getDoctorSchedule(this.selectedDoctor.maNhanVien, this.selectedDate).subscribe({
            next: (schedules) => {
                this.schedules = schedules;
                this.loadingSchedule = false;
            },
            error: (err) => {
                this.loadingSchedule = false;
                this.scheduleFailed = true;
                this.schedules = [];
            },
        });
    }

    onDateChange(): void {
        this.loadSchedule();
    }

    formatDate(date: Date | string): string {
        return new Date(calendarDate(date) + 'T00:00:00').toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' });
    }

    closeSchedule(): void {
        this.scheduleRequest?.unsubscribe();
        this.selectedDoctor = null;
        this.schedules = [];
    }
}
