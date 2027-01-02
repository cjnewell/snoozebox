"""drop caretakers table

Caretakers are now kept on people's phones, where the server can't read them.

Revision ID: e4f1c7a09b52
Revises: bc6a999556dc
Create Date: 2027-01-01 21:30:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'e4f1c7a09b52'
down_revision: Union[str, Sequence[str], None] = 'bc6a999556dc'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema. Every row in the table is lost."""
    op.drop_table('caretakers')


def downgrade() -> None:
    """Downgrade schema. The table comes back empty."""
    op.create_table('caretakers',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('name', sa.String(length=100), nullable=False),
    sa.Column('date_of_birth', sa.Date(), nullable=False),
    sa.Column('gender', sa.Enum('female', 'male', 'other', name='gender', native_enum=False, create_constraint=True, length=20), nullable=False),
    sa.Column('caretaker_type', sa.Enum('mother', 'father', 'grandparent', 'guardian', 'other', name='caretaker_type', native_enum=False, create_constraint=True, length=20), nullable=False),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_caretakers'))
    )
