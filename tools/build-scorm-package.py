"""Builds the SCORM package: a ZIP of the learning-unit folder with imsmanifest.xml at the top level.

Run from the project folder:  python tools/build-scorm-package.py
"""
import os
import zipfile

SOURCE = 'learning-unit'
TARGET = os.path.join('dist', 'naki-learning-unit-scorm12.zip')

os.makedirs('dist', exist_ok=True)
with zipfile.ZipFile(TARGET, 'w', zipfile.ZIP_DEFLATED) as package:
    for folder, subfolders, names in os.walk(SOURCE):
        # Skip hidden folders and files (for example the editor's ".idea" folder): they are not part of the unit
        subfolders[:] = [name for name in subfolders if not name.startswith('.')]
        for name in sorted(name for name in names if not name.startswith('.')):
            path = os.path.join(folder, name)
            # Paths inside the ZIP are relative to the unit folder and use forward slashes
            package.write(path, os.path.relpath(path, SOURCE).replace(os.sep, '/'))

with zipfile.ZipFile(TARGET) as package:
    names = package.namelist()
print(f'{TARGET}: {len(names)} files, {os.path.getsize(TARGET) // 1024} KB')
print('imsmanifest.xml at top level:', 'imsmanifest.xml' in names)
