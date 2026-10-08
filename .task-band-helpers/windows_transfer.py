import os, pathlib, runpy, sys
def setxattr(path, name, value):
    pathlib.Path(str(path) + ':' + name).write_bytes(value)
def getxattr(path, name):
    return pathlib.Path(str(path) + ':' + name).read_bytes()
os.setxattr = setxattr
os.getxattr = getxattr
runpy.run_path(str(pathlib.Path(__file__).with_name('library_file_transfer.py')), run_name='__main__')
