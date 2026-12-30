from app.workers.task_registry import TaskHandlerRegistry
from app.workers.task_handlers import handle_print_message


def create_task_registry() -> TaskHandlerRegistry:
    registry = TaskHandlerRegistry()

    registry.register(
        "print_message",
        handle_print_message,
    )

    return registry