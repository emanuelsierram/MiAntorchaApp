# Architecture

The student Bible study flow follows an atomic-design structure:

## Atoms

- `components/atoms/ActionIconButton.tsx` — accessible icon-only actions.

## Molecules

- `components/molecules/SectionHeader.tsx` — page title and back action.
- `components/molecules/FormHeader.tsx` — reusable section heading and optional action.
- `components/molecules/StudentInfoCard.tsx` — student list card that opens the study page.

## Organisms

- `components/organisms/StudentStudyInfo.tsx` — student details with local view/edit mode.
- `components/organisms/StudyLessonsTable.tsx` — mock lesson table and selectable lesson details.

## Templates

- `components/templates/StudentStudyTemplate.tsx` — scrollable page layout with the section header.

## Pages

- `app/(tabs)/index.tsx` — mock student list.
- `app/students/[id]/study.tsx` — selected student's Bible study information and lessons.

Mock students and lesson records are defined in `src/data/mock-students.ts`. This flow is not connected to the API.
