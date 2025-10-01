describe('Pengujian E2E untuk Aplikasi Todo', () => {
    // Fungsi ini berjalan sebelum setiap tes (`it`) dalam blok `describe` ini
    beforeEach(() => {
        // Kunjungi halaman aplikasi kita
        cy.visit('./index.html');

        // Pastikan localStorage bersih sebelum setiap tes untuk isolasi
        cy.window().then((win) => {
            win.localStorage.clear();
        });

        // Kunjungi lagi untuk me-refresh state setelah clear
        cy.visit('./index.html');
    });

    it('seharusnya bisa menambah tugas baru', () => {
        const newItem = 'Belajar Cypress';

        // Cari input, ketik teks, lalu tekan enter
        cy.get('#todo-input').type(`${newItem}{enter}`);

        // Verifikasi:
        // 1. Seharusnya ada 1 item di daftar todo.
        // 2. Item tersebut harus berisi teks yang kita ketik.
        // 3. Input field harus kosong setelah submit.
        cy.get('#todo-list li').should('have.length', 1);
        cy.get('#todo-list li').first().should('have.text', `${newItem}Hapus`);
        cy.get('#todo-input').should('have.value', '');
    });

    it('seharusnya bisa menandai tugas sebagai selesai', () => {
        const newItem = 'Belajar menandai tugas';
        cy.get('#todo-input').type(`${newItem}{enter}`);

        // Klik pada teks tugas untuk menandainya
        cy.get('#todo-list li span').first().click();

        // Verifikasi:
        // Elemen span di dalam <li> sekarang harus memiliki class 'completed'
        cy.get('#todo-list li span').first().should('have.class', 'completed');
    });

    it('seharusnya bisa menghapus tugas', () => {
        const newItem = 'Tugas yang akan dihapus';
        cy.get('#todo-input').type(`${newItem}{enter}`);

        // Pastikan tugas ada sebelum dihapus
        cy.get('#todo-list li').should('have.length', 1);

        // Klik tombol hapus
        cy.get('.delete-btn').first().click();

        // Verifikasi:
        // Seharusnya tidak ada lagi item <li> di daftar
        cy.get('#todo-list li').should('not.exist');
        cy.get('#todo-list').should('contain.text', 'Belum ada tugas.');
    });

    it('seharusnya bisa memfilter tugas', () => {
        // Tambah 2 tugas
        cy.get('#todo-input').type('Tugas Aktif{enter}');
        cy.get('#todo-input').type('Tugas Selesai{enter}');

        // Selesaikan tugas kedua
        cy.get('#todo-list li').eq(1).find('span').click();

        // 1. Klik filter "Selesai"
        cy.get('[data-filter="completed"]').click();
        cy.get('#todo-list li').should('have.length', 1);
        cy.get('#todo-list li').first().should('contain.text', 'Tugas Selesai');

        // 2. Klik filter "Aktif"
        cy.get('[data-filter="active"]').click();
        cy.get('#todo-list li').should('have.length', 1);
        cy.get('#todo-list li').first().should('contain.text', 'Tugas Aktif');

        // 3. Klik filter "Semua"
        cy.get('[data-filter="all"]').click();
        cy.get('#todo-list li').should('have.length', 2);
    });
});
