import runpy
import sys


def observe(event, _args):
    if event in {
        "socket.connect", "socket.sendto", "socket.sendmsg", "socket.getaddrinfo",
        "socket.gethostbyname", "socket.gethostbyaddr", "socket.getnameinfo",
    }:
        print(f"Worker attempted network access: {event}", file=sys.stderr, flush=True)
        raise RuntimeError(f"Synthetic preview worker attempted {event}")


sys.addaudithook(observe)
runpy.run_module("backend.worker", run_name="__main__", alter_sys=True)
