"""buat tabel kategori dan latihan

Revision ID: 919a19c42a1b
Revises:
Create Date: 2026-12-09 14:51:15.689836

Catatan:
Tabel `kategori` dan `latihan` sudah dibuat lebih dulu oleh schema.sql,
sehingga migrasi pertama ini sengaja dibiarkan kosong. Fungsinya hanya
menjadi titik awal Alembic (baseline) agar revisi berikutnya dapat
dibandingkan terhadapnya.
"""

from typing import Sequence, Union

# revision identifiers, used by Alembic.
revision: str = "919a19c42a1b"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Tidak ada perubahan: tabel sudah ada dari schema.sql."""
    pass


def downgrade() -> None:
    """Tidak ada yang perlu dibatalkan."""
    pass