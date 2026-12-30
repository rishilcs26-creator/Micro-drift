#include "MacroDriftGameMode.h"
#include "MacroDriftTestVehiclePawn.h"

AMacroDriftGameMode::AMacroDriftGameMode()
{
    DefaultPawnClass = AMacroDriftTestVehiclePawn::StaticClass();
}
