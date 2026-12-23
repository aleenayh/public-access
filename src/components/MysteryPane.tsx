import { Dialog } from "radix-ui";
import { useGame } from "../context/GameContext";
import { PlayerRole, type Mystery, type Questions } from "../context/types";
import { parseMarkupFromString } from "../utils/parseMarkupFromString";
import { CloseButton } from "./shared/CloseButton";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import { Divider } from "./shared/Divider";
import { useEffect, useState } from "react";
import { Pencil } from "./svgs/Pencil";
import { ButtonWithSfx, CheckboxWithSfx, SubmitButtonWithSfx } from "./shared/PrimitiveInputsWithSfx";

export function MysteryPane() {
	const { gameState, user:{role} } = useGame();
	const regularMysteries = gameState.mysteries.filter((mystery) => mystery.id !== "tv-odyssey-mystery");
	const [displayedMystery, setDisplayedMystery] = useState<string | null>(regularMysteries[0]?.id || null);

	//reset the displayed mystery if a mystery is added or removed; otherwise can get stuck on a removed mystery
	useEffect(() => {
		const filteredMysteries = gameState.mysteries.filter((mystery) => mystery.id !== "tv-odyssey-mystery");
		if (filteredMysteries.some((mystery)=> mystery.id === displayedMystery)) return
		// eslint-disable-next-line react-hooks/set-state-in-effect
		setDisplayedMystery(filteredMysteries[0]?.id || null)
	}, [gameState.mysteries, setDisplayedMystery, displayedMystery])

	return (
		<div className="flex flex-col w-full h-full">
			{regularMysteries.length > 1 && <div className="flex gap-2 justify-center">{regularMysteries.map((mystery) => <ButtonWithSfx key={mystery.id} onClick={() => setDisplayedMystery(mystery.id)} className={`formButton max-w-1/3 grow text-xs leading-none text-balance ${displayedMystery === mystery.id && "formButtonActive"}`}><p>{mystery.name}</p></ButtonWithSfx>)}</div>}
			{displayedMystery && <MysteryContent mysteryId={displayedMystery} key={displayedMystery} />}
			{role === PlayerRole.KEEPER && <AddMysteryButton />}
			</div>
	);
}

export function MysteryContent({ mysteryId }: { mysteryId: string }) {
	const [confirmResolveModalOpen, setConfirmResolveModalOpen] = useState(false)
	const [resolvingQuestion, setResolvingQuestion] = useState<Questions|null>(null)
	const { gameState, updateGameState, user: {role} } = useGame();
	const {register, handleSubmit, reset} = useForm<{clue:string}>({
		defaultValues: {
			clue: "",
		},
	});
	const [introExpanded, setIntroExpanded] = useState(false);
	const mystery = gameState.mysteries.find((m) => m.id === mysteryId);
	if (!mystery) return;

	const addClue = (data: {clue:string}) => {
		const newClues = [...mystery.clues, {text: data.clue, used: false}];
		updateGameState({
			...gameState,
			mysteries: gameState.mysteries.map((m) => m.id === mystery.id ? { ...m, clues: newClues } : m),
		});
		toast.success(`Clue added: ${data.clue}`)
		reset();
	}
	const turnKey = () => {
		updateGameState({
			...gameState,
			mysteries: gameState.mysteries.map((m) => m.id === mysteryId ? { ...m, customKey: { title: m.customKey?.title || "", text: m.customKey?.text || "", checked: !m.customKey?.checked } } : m),
		})
	}
	const markClue = (text: string) => {
		updateGameState({
			...gameState,
			mysteries: gameState.mysteries.map((m) => m.id === mysteryId ? { ...m, clues: m.clues.map((c) => c.text === text ? { ...c, used: !c.used } : c) } : m),
		})
	}

	const removeClue = (text: string) => {
		updateGameState({
			...gameState,
			mysteries: gameState.mysteries.map((m) => m.id === mysteryId ? { ...m, clues: m.clues.filter((c) => c.text !== text) } : m),
		})
	}

	const confirmResolve = (question: Questions) => {
		setResolvingQuestion(question)
		setConfirmResolveModalOpen(true);
	}

	const resolve = () => {
		const newClues = mystery.clues.filter((c) => !c.used)
		const newQuestions = mystery.questions.filter((q)=> q.text !== resolvingQuestion?.text)
		updateGameState({
			...gameState,
			mysteries: gameState.mysteries.map((m) => 
				m.id === mysteryId ? {
					...m,
					clues: newClues,
					questions: newQuestions,
				} : m
			)
		})
		setConfirmResolveModalOpen(false)
		setResolvingQuestion(null)
	}
	
	return ( 
		<div className={`flex-1 w-full h-full flex flex-col gap-2 overflow-auto`}>
			<Dialog.Root open={confirmResolveModalOpen} onOpenChange={setConfirmResolveModalOpen}>
				<Dialog.Portal>
				<Dialog.Overlay className="DialogOverlay" />
					<Dialog.Content className="DialogContent">
						<Dialog.Title>Resolve the question: {resolvingQuestion?.text}</Dialog.Title>
						<div className="flex flex-col justify-center items-center gap-6">
						<div>This will remove the question and opportunity from the mystery view. Confirming will also clear {mystery.clues.filter((c) => c.used).length} explained Clues.</div>
						<ButtonWithSfx className="formButton" onClick={resolve}><p>Resolve Question</p></ButtonWithSfx></div>
					</Dialog.Content>
				</Dialog.Portal>
				
			</Dialog.Root>
			<h3 className="text-lg font-bold text-theme-text-accent flex gap-2 items-center"><span className="grow">{mystery.name}</span> {role === PlayerRole.KEEPER && <EditMysteryButton mystery={mystery} />}</h3>

			{mystery.intro && <div>
				{introExpanded ?
					<div className="border border-theme-border text-left text-sm flex flex-col gap-2">{mystery.intro.map((line) => <p key={line}>{parseMarkupFromString(line)}</p>)}
					<ButtonWithSfx onClick={()=> setIntroExpanded(false)} className="formButton mx-auto"><p>Hide Introduction</p></ButtonWithSfx>
					</div>
					:
					<ButtonWithSfx onClick={()=> setIntroExpanded(true)} className="formButton mx-auto"><p>View Introduction</p></ButtonWithSfx>
				}
				</div>}

			<div className="flex flex-col gap-2 grow">
			<div className="flex gap-2"><div className="border border-theme-border flex-1 p-2">
				{mystery.questions.map((question) => <div key={question.text}>
					<h4 className="text-sm font-bold text-theme-text-accent">{question.text}</h4>
					<div className="flex gap-2 w-full justify-center"><span className="text-xs text-theme-text-muted">Complexity: {question.complexity}</span>
						{role === PlayerRole.KEEPER && <ButtonWithSfx className="rounded-md bg-theme-bg-secondary px-2 text-xs hover:bg-theme-bg-accent text-theme-text-primary flex justify-center items-center leading-none" onClick={() => confirmResolve(question)}><p>Resolve</p></ButtonWithSfx>}</div>
					{question.opportunity && <p className="text-xs text-left">Opportunity: <span className="italic">{question.opportunity}</span></p>}
					</div>)}
				</div>

				<div className="border border-theme-border flex-1"><h4>Clues</h4>
				<div className="text-xs flex justify-center items-center text-theme-text-muted">earned: {mystery.clues.length} <Diamond/> used: {mystery.clues.filter((c) => c.used).length} <Diamond/> available: {mystery.clues.filter((c) => !c.used).length}</div>
					<div className="flex flex-col gap-1">
							{mystery.clues.map((clue) => <div key={clue.text} className={`${clue.used ? "text-theme-text-muted" : ""} text-left inline-flex items-baseline gap-2 justify-start pl-2`}>
							<CheckboxWithSfx defaultChecked={clue.used} className="mr-2" onChange={() => markClue(clue.text)} />
							<ButtonWithSfx className="rounded-full bg-theme-bg-secondary w-4 h-4 text-xs hover:bg-theme-bg-accent text-theme-text-primary flex justify-center items-center leading-none" onClick={()=>removeClue(clue.text)}><p>X</p></ButtonWithSfx>
							{parseMarkupFromString(clue.text)}</div>)}</div>
			</div></div>

			<form onSubmit={handleSubmit(addClue)} className="flex gap-2 items-center">
				<label htmlFor="clue" className="sr-only">Add a clue</label>
				<input type="text" placeholder="Add clue..." required={true} className="flex-1" {...register("clue")} />
				<SubmitButtonWithSfx className="formButton"><p>+</p></SubmitButtonWithSfx>
			</form>
			</div>


			{mystery.customKey && <div className="border border-theme-border p-2">
				<h4 className="text-md font-bold text-theme-text-accent">{mystery.customKey.title}</h4>
				<p className="text-left"><CheckboxWithSfx defaultChecked={mystery.customKey.checked} className="mr-2" onChange={turnKey} />
				{parseMarkupFromString(mystery.customKey.text)}
				</p>
				</div>
			}
			</div>
	)
}

function Diamond() {
	return <span className="text-theme-text-accent text-[0.5rem] px-2">◈</span>
}

type AddMysteryInputs = {
	name: string;
	introduction: string | undefined;
	questions: { text: string, complexity: number, opportunity: string }[];
	customKey: {title: string, text: string} | undefined;
}

function EditMysteryButton({ mystery }: { mystery: Mystery }) {
	const [open, setOpen] = useState(false);
	return (
		<Dialog.Root open={open} onOpenChange={setOpen}>
			<Dialog.Trigger>
				<Pencil />
			</Dialog.Trigger>
			<Dialog.Portal>
				<Dialog.Overlay className="DialogOverlay" />
				<MysteryForm mystery={mystery} closeModal={() => setOpen(false)} />
			</Dialog.Portal>
		</Dialog.Root>
	)
}

function AddMysteryButton() {
	const [open, setOpen] = useState(false);
	return (
		<Dialog.Root open={open} onOpenChange={setOpen}>
			<Dialog.Trigger asChild>
				<ButtonWithSfx className="formButton my-4">
					<p>Add Mystery</p>
				</ButtonWithSfx>
			</Dialog.Trigger>
			<Dialog.Portal>
				<Dialog.Overlay className="DialogOverlay" />
				<MysteryForm closeModal={() => setOpen(false)} />
			</Dialog.Portal>
		</Dialog.Root>
	)
}

function MysteryForm({ mystery, closeModal }: {mystery?:Mystery, closeModal: () => void}) {
	const { gameState, updateGameState } = useGame();
	const {register, handleSubmit, reset, watch, setValue} = useForm<AddMysteryInputs>({
		defaultValues: {
			name: mystery?.name || "",
			introduction: mystery?.intro?.join("\n") || undefined,
			questions: mystery?.questions || [{text: "", complexity: 6, opportunity: ""}],
			customKey: mystery?.customKey ? {title: mystery.customKey.title, text: mystery.customKey.text} : undefined,
		},
	});

	const addQuestion = () => {
		const newQuestions = [...watch("questions"), {text: "", complexity: 6, opportunity: ""}];
		setValue("questions", newQuestions);
	}
	const removeQuestion = (index: number) => {
		const newQuestions = watch("questions").filter((_, i) => i !== index);
		setValue("questions", newQuestions);
	}

	const addMystery = (data: AddMysteryInputs) => {
		const id = mystery?.id || crypto.randomUUID();
		const omitKey = data.customKey?.text === "" && data.customKey.title === ""
		const customKey = omitKey ? undefined : { checked: mystery?.customKey?.checked || false, title: data.customKey?.title || "", text: data.customKey?.text || "" };
		const intro = data.introduction?.split("\n\n").map((line)=> (line.replace("\n", " ")))
		const newMystery: Mystery = {
			id,
			name: data.name,
			intro,
			questions: data.questions.map((q)=> {return {
				...q, complexity: Number(q.complexity
				)
			}}),
			clues: mystery?.clues || [],
			...(!omitKey && {customKey: customKey}),
		}
		if (mystery) {
			updateGameState({
				...gameState,
				mysteries: gameState.mysteries.map((m) => m.id === mystery.id ? newMystery : m)
			})
			toast.success(`Mystery updated: ${data.name}`)
		} else {
			updateGameState({
				...gameState,
				mysteries: [...gameState.mysteries, newMystery],
			})
			toast.success(`Mystery added: ${data.name}`)
		}
		closeModal();
		reset();
	}

	const removeMystery = () => {
		if (mystery?.id === "tv-odyssey-mystery") {
			toast.error("TV Odyssey Mystery cannot be removed")
			return;
		}
		updateGameState({
			...gameState,
			mysteries: gameState.mysteries.filter((m) => m.id !== mystery?.id),
		})
		toast.success(`Mystery removed: ${mystery?.name}`)
		closeModal();
	}
	return (
				<Dialog.Content className="DialogContent">
					<Dialog.Close asChild>
						<CloseButton />
					</Dialog.Close>
					<Dialog.Title className="DialogTitle">{mystery ? "Edit Mystery" : "Add Mystery"}</Dialog.Title>
					<Dialog.Description className="DialogDescription hidden">
						Add a new mystery to the game or edit an existing mystery.
					</Dialog.Description>
					<form onSubmit={handleSubmit(addMystery)} className="flex flex-col gap-2">
						<label htmlFor="name">Mystery Title</label>
						<input type="text" required={true} {...register("name")} />

						<label htmlFor="introduction">Introduction: <span className="text-xs text-theme-text-muted mx-1 italic">(Optional)</span></label>
						<textarea {...register("introduction")} />
						<Divider/>

						{watch("questions")?.map((_, index) => (
							<div key={`question-${index}`} className="grid grid-cols-[4fr_1fr] gap-2">
								<label htmlFor={`questions.${index}.text`} className="flex flex-col"><span>Question: 								<ButtonWithSfx onClick={() => removeQuestion(index)} className="px-1 text-xs text-theme-text-muted bg-theme-bg-primary rounded-lg hover:bg-theme-bg-secondary border border-theme-border hover:text-theme-text-accent mx-6 my-1"><p>Remove</p></ButtonWithSfx></span>
								<input type="text" {...register(`questions.${index}.text`)} /></label>
								<label htmlFor={`questions.${index}.complexity`}>Complexity:
								<input type="number" min={1} max={16} {...register(`questions.${index}.complexity`)} /></label>
								<label htmlFor={`questions.${index}.opportunity`} className="col-span-2 flex gap-2 items-center">Opportunity:
								<input type="textarea" className="grow" {...register(`questions.${index}.opportunity`)} /></label>
							</div>
						))}
						<ButtonWithSfx className="formButton" onClick={addQuestion}><p>Add Another Question</p></ButtonWithSfx>
						<Divider/>
						<label htmlFor="customKey">Custom Key: <span className="text-xs text-theme-text-muted mx-1 italic">(Optional)</span></label>

							<input type="text" className="flex-1" placeholder="Title..."{...register("customKey.title")} />
						<input type="textarea" placeholder="Key Prompt..." {...register("customKey.text")} />
						<Divider/>

						<div className="flex gap-2 justify-between"><SubmitButtonWithSfx  className="formButton grow">
							<p>{mystery ? "Save Changes" : "Add Mystery"}</p>
				</SubmitButtonWithSfx>
				{mystery && mystery.id !== "tv-odyssey-mystery" && <ButtonWithSfx className="formButton grow" onClick={removeMystery}><p>Remove Mystery</p></ButtonWithSfx>}
				</div>
					</form>
				</Dialog.Content>
	)
}
