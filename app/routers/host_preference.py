from fastapi import APIRouter, Depends, HTTPException, status

from app.db import AsyncSession, get_db
from app.models.admin import AdminDetails
from app.models.host_preference import MyHost, MyHostsUpdate
from app.operation import OperatorType
from app.operation.host_preference import HostPreferenceOperation
from app.utils import responses

from .authentication import get_current_session

operator = HostPreferenceOperation(operator_type=OperatorType.API)
router = APIRouter(tags=["My hosts"], prefix="/api/my-hosts", responses={401: responses._401, 403: responses._403})


async def personalizing_admin(admin: AdminDetails = Depends(get_current_session)) -> AdminDetails:
    """Any signed-in admin manages their own view. API keys are not accepted."""
    if not admin.is_owner and admin.is_limited and admin.role and admin.role.disabled_when_limited:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Admin is limited — all access blocked")
    return admin


@router.get("", response_model=list[MyHost])
async def get_my_hosts(db: AsyncSession = Depends(get_db), admin: AdminDetails = Depends(personalizing_admin)):
    """Hosts with this admin's private names, in this admin's order."""
    return await operator.get_my_hosts(db, admin)


@router.put("", response_model=list[MyHost], responses={400: responses._400, 404: responses._404})
async def save_my_hosts(
    payload: MyHostsUpdate,
    db: AsyncSession = Depends(get_db),
    admin: AdminDetails = Depends(personalizing_admin),
):
    """Save names and order. Master hosts are never modified."""
    return await operator.save_my_hosts(db, payload, admin)


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
async def reset_my_hosts(db: AsyncSession = Depends(get_db), admin: AdminDetails = Depends(personalizing_admin)):
    """Go back to the master names and order."""
    await operator.reset_my_hosts(db, admin)
