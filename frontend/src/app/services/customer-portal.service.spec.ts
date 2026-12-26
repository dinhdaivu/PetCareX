import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { CustomerPortalService, Product } from './customer-portal.service';

describe('Shopping cart', () => {
  let cart: CustomerPortalService;
  const item: Product = { maSanPham: '1', tenSanPham: 'Lược', loaiSanPham: 'Phụ kiện', giaTien: 79000, tonKho: 3 };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    spyOn(Storage.prototype, 'getItem').and.returnValue(null);
    spyOn(Storage.prototype, 'setItem');
    cart = TestBed.inject(CustomerPortalService);
  });

  it('checks the combined quantity when adding from different pages', () => {
    expect(cart.addToCart(item, 2)).toBeTrue();
    expect(cart.addToCart(item, 2)).toBeFalse();
    expect(cart.getCartCount()).toBe(2);
    expect(cart.addToCart(item)).toBeTrue();
    expect(cart.getCartTotal()).toBe(237000);
  });

  it('rejects out-of-stock, fractional and invalid quantities', () => {
    expect(cart.addToCart({ ...item, tonKho: 0 })).toBeFalse();
    expect(cart.addToCart(item, 1.2)).toBeFalse();
    expect(cart.addToCart(item, -1)).toBeFalse();
    expect(cart.getCartCount()).toBe(0);
  });

  it('does not exceed stock when editing the cart and allows removing items', () => {
    cart.addToCart(item);
    cart.updateCartQuantity(item.maSanPham, 4);
    expect(cart.getCartCount()).toBe(1);
    cart.updateCartQuantity(item.maSanPham, 0);
    expect(cart.getCartCount()).toBe(0);
  });
});
