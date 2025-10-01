// Import test runner dan assertion dari Playwright
import { test, expect } from '@playwright/test';

// Kelompokkan tes yang berhubungan
test.describe('Pengujian E2E untuk Aplikasi Todo', () => {
    // Fungsi ini berjalan sebelum setiap tes
    test.beforeEach(async ({ page }) => {
        // Kunjungi halaman aplikasi. Gunakan path file langsung.
        await page.goto('file://' + __dirname + '/../index.html');

        // Pastikan localStorage bersih (Playwright context baru sudah bersih,
        // tapi ini adalah cara eksplisit jika diperlukan).
        await page.evaluate(() => localStorage.clear());

        // Kunjungi lagi untuk state yang benar-benar baru
        await page.goto('file://' + __dirname + '/../index.html');
    });

    test('seharusnya bisa menambah tugas baru', async ({ page }) => {
        const newItem = 'Belajar Playwright';

        // Cari input, isi dengan teks
        await page.locator('#todo-input').fill(newItem);
        // Tekan tombol submit
        await page.locator('button[type="submit"]').click();

        // Verifikasi:
        // 1. Seharusnya ada 1 item di daftar todo.
        await expect(page.locator('#todo-list li')).toHaveCount(1);
        // 2. Item tersebut harus berisi teks yang kita ketik.
        await expect(page.locator('#todo-list li').first()).toContainText(newItem);
        // 3. Input field harus kosong.
        await expect(page.locator('#todo-input')).toBeEmpty();
    });

    test('seharusnya bisa menandai tugas sebagai selesai', async ({ page }) => {
        const newItem = 'Belajar menandai tugas';
        await page.locator('#todo-input').fill(newItem);
        await page.locator('button[type="submit"]').click();

        // Klik pada teks tugas
        await page.locator('#todo-list li span').first().click();

        // Verifikasi:
        // Elemen span sekarang harus memiliki class 'completed'
        await expect(page.locator('#todo-list li span').first()).toHaveClass(/completed/);
    });

    test('seharusnya bisa menghapus tugas', async ({ page }) => {
        const newItem = 'Tugas yang akan dihapus';
        await page.locator('#todo-input').fill(newItem);
        await page.locator('button[type="submit"]').click();

        // Pastikan tugas ada
        await expect(page.locator('#todo-list li')).toHaveCount(1);
        
        // Klik tombol hapus
        await page.locator('.delete-btn').first().click();

        // Verifikasi:
        // Seharusnya tidak ada lagi item <li>
        await expect(page.locator('#todo-list li')).toHaveCount(0);
        await expect(page.locator('#todo-list')).toContainText('Belum ada tugas.');
    });

    test('seharusnya bisa memfilter tugas', async ({ page }) => {
        // Tambah 2 tugas
        await page.locator('#todo-input').fill('Tugas Aktif');
        await page.locator('button[type="submit"]').click();
        await page.locator('#todo-input').fill('Tugas Selesai');
        await page.locator('button[type="submit"]').click();

        // Selesaikan tugas kedua
        await page.locator('#todo-list li').nth(1).locator('span').click();

        // 1. Klik filter "Selesai"
        await page.locator('[data-filter="completed"]').click();
        await expect(page.locator('#todo-list li')).toHaveCount(1);
        await expect(page.locator('#todo-list li').first()).toContainText('Tugas Selesai');

        // 2. Klik filter "Aktif"
        await page.locator('[data-filter="active"]').click();
        await expect(page.locator('#todo-list li')).toHaveCount(1);
        await expect(page.locator('#todo-list li').first()).toContainText('Tugas Aktif');

        // 3. Klik filter "Semua"
        await page.locator('[data-filter="all"]').click();
        await expect(page.locator('#todo-list li')).toHaveCount(2);
    });
});
